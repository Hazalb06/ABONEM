import "server-only";

import { createHash } from "node:crypto";

import {
  buildCatalogForModel,
  buildModelPayload,
  buildRuleSuggestions,
  catalogPlanRefs,
  insightFingerprint,
  loadCachedOrGenerate,
  revalidateCachedSuggestions,
  validateLlmSuggestions,
  type AlternativeSubscription,
  type CachedPayload,
  type InsightFingerprintInput,
  type ValidatedSuggestion,
} from "@/lib/alternatives";
import { toIsoDateUtc, type CurrencyCode } from "@/lib/calc";
import { subscriptionCategory } from "@/lib/subscription";
import { resolveMonthlyUsage } from "@/lib/usage";
import { prisma } from "@/server/db";
import {
  dailyQuotaLimit,
  generateAlternativeSuggestions,
  isAiConfigured,
} from "@/server/ai/client";
import { consumeDailyQuota, consumeRateLimit } from "@/server/rate-limit";
import { getCatalog } from "@/server/queries/catalog";
import { getUserFxRates, type UserFxSnapshot } from "@/server/queries/fx";
import { getUserSettings } from "@/server/queries/settings";
import { getUsageSnapshots, snapshotFor } from "@/server/queries/usage";
import { getLocale } from "@/server/i18n";

export type AlternativesPageData = {
  rates: UserFxSnapshot;
  hasSubscriptions: boolean;
  suggestions: ValidatedSuggestion[];
  source: "ai" | "rules";
  fromCache: boolean;
  aiConfigured: boolean;
  quotaExceeded: boolean;
  rateLimited: boolean;
  fallback: boolean;
};

function hashFingerprint(input: InsightFingerprintInput): string {
  return createHash("sha256").update(insightFingerprint(input)).digest("hex");
}

async function loadSubscriptions(
  userId: string,
): Promise<AlternativeSubscription[]> {
  const [rows, snapshots, catalog] = await Promise.all([
    prisma.subscription.findMany({
      where: {
        userId,
        status: { in: ["ACTIVE", "TRIAL"] },
      },
      select: {
        id: true,
        customName: true,
        planName: true,
        priceMinor: true,
        currency: true,
        billingCycle: true,
        status: true,
        isMandatory: true,
        serviceId: true,
        isShared: true,
        sharedMembers: { select: { id: true } },
        service: {
          select: {
            slug: true,
            name: true,
            category: { select: { slug: true, name: true } },
          },
        },
        category: { select: { slug: true, name: true } },
      },
      orderBy: { nextRenewalDate: "asc" },
    }),
    getUsageSnapshots(userId),
    getCatalog(),
  ]);

  const plansByService = new Map(
    catalog.services.map((service) => [service.id, service.plans]),
  );

  return rows.filter((row) => row.isMandatory !== true).map((row) => {
    const snapshot = snapshotFor(snapshots, row.id);
    const usage = resolveMonthlyUsage({
      checkInCount30: snapshot.checkInCount30,
      fullWindow: snapshot.fullWindow,
      frequency: snapshot.frequency,
    });
    const category = subscriptionCategory(row);

    return {
      id: row.id,
      displayName: row.customName ?? row.service?.name ?? row.planName,
      serviceId: row.serviceId,
      serviceSlug: row.service?.slug ?? null,
      catalogServiceName: row.service?.name ?? null,
      categorySlug: category.slug,
      planName: row.planName,
      priceMinor: row.priceMinor,
      currency: row.currency as CurrencyCode,
      billingCycle: row.billingCycle,
      status: row.status,
      usageFrequency: snapshot.frequency,
      usageCount: usage.count,
      alreadyShared: row.isShared && row.sharedMembers.length > 0,
      plans: row.serviceId ? (plansByService.get(row.serviceId) ?? []) : [],
    };
  });
}

export async function getAlternativesPageData(
  userId: string,
  options: { allowGenerate?: boolean } = {},
): Promise<AlternativesPageData> {
  const allowGenerate = options.allowGenerate ?? true;
  const [subscriptions, catalog, rates, settings, locale] = await Promise.all([
    loadSubscriptions(userId),
    getCatalog(),
    getUserFxRates(userId),
    getUserSettings(userId),
    getLocale(),
  ]);

  const isStudent = settings?.isStudent ?? false;
  const catalogPlans = catalogPlanRefs(catalog.services);
  const modelCatalog = buildCatalogForModel(
    catalog.services,
    isStudent,
    rates,
  );
  const payload = buildModelPayload({
    locale,
    isStudent,
    currency: rates.base,
    subscriptions,
    catalog: modelCatalog,
  });

  const fingerprint = hashFingerprint({
    locale,
    isStudent,
    currency: rates.base,
    ratesDateIso: rates.dateIso,
    rates: Object.fromEntries(
      Object.entries(rates).filter(
        ([key]) => key !== "base" && key !== "dateIso" && key !== "missing" && key !== "stale",
      ),
    ) as Record<string, string | null | undefined>,
    catalog: catalog.services.map((service) => ({
      slug: service.slug,
      plans: service.plans.map((plan) => ({
        name: plan.name,
        priceMinor: plan.priceMinor,
        currency: plan.currency,
        billingCycle: plan.billingCycle,
        checkedAt: plan.checkedAt,
        isStudent: plan.isStudent,
      })),
    })),
    subscriptions: subscriptions.map((item) => ({
      id: item.id,
      serviceId: item.serviceId,
      planName: item.planName,
      priceMinor: item.priceMinor,
      currency: item.currency,
      billingCycle: item.billingCycle,
      status: item.status,
      usageFrequency: item.usageFrequency,
      usageCount: item.usageCount,
    })),
  });

  const rules = (): ValidatedSuggestion[] =>
    buildRuleSuggestions(subscriptions, rates);

  const emptyBase = {
    rates,
    hasSubscriptions: subscriptions.length > 0,
    aiConfigured: isAiConfigured(),
    quotaExceeded: false,
    rateLimited: false,
  };

  if (subscriptions.length === 0) {
    return {
      ...emptyBase,
      suggestions: [],
      source: "rules",
      fromCache: false,
      fallback: false,
    };
  }

  const cachedRow = await prisma.aiInsight.findUnique({
    where: { userId_inputHash: { userId, inputHash: fingerprint } },
    select: { payload: true },
  });

  if (cachedRow) {
    const cached = revalidateCachedSuggestions({
      payload: cachedRow.payload,
      subscriptions,
      catalogPlans,
      isStudent,
      rates,
    });
    const source =
      cachedRow.payload &&
      typeof cachedRow.payload === "object" &&
      "source" in cachedRow.payload &&
      cachedRow.payload.source === "ai"
        ? "ai"
        : "rules";

    if (source === "ai" || !isAiConfigured()) {
      return {
        ...emptyBase,
        suggestions: cached,
        source,
        fromCache: true,
        fallback: source === "rules",
      };
    }
  }

  if (!isAiConfigured() || !allowGenerate) {
    const suggestions = rules();
    return {
      ...emptyBase,
      suggestions,
      source: "rules",
      fromCache: false,
      fallback: true,
    };
  }

  const dayIso = toIsoDateUtc(new Date());
  if (!(await consumeRateLimit(`ai:${userId}`, 10, 60_000))) {
    return {
      ...emptyBase,
      suggestions: rules(),
      source: "rules",
      fromCache: false,
      rateLimited: true,
      fallback: true,
    };
  }

  if (!(await consumeDailyQuota(`ai:${userId}`, dailyQuotaLimit(), dayIso))) {
    return {
      ...emptyBase,
      suggestions: rules(),
      source: "rules",
      fromCache: false,
      quotaExceeded: true,
      fallback: true,
    };
  }

  const generated = await loadCachedOrGenerate<CachedPayload>({
    read: async () => null,
    generate: async () => {
      const llm = await generateAlternativeSuggestions(payload);
      if (!llm) {
        return { source: "rules", suggestions: rules() };
      }

      const validated = validateLlmSuggestions({
        raw: { suggestions: llm },
        subscriptions,
        catalogPlans,
        isStudent,
        rates,
      });

      if (validated.length === 0 && llm.length > 0) {
        return { source: "rules", suggestions: rules() };
      }

      return { source: "ai", suggestions: validated };
    },
    write: async (value) => {
      if (value.source !== "ai") {
        return;
      }
      await prisma.aiInsight.upsert({
        where: { userId_inputHash: { userId, inputHash: fingerprint } },
        create: {
          userId,
          inputHash: fingerprint,
          payload: value,
        },
        update: { payload: value },
      });
    },
  });

  const fallback = generated.value.source !== "ai";
  return {
    ...emptyBase,
    suggestions: generated.value.suggestions,
    source: generated.value.source,
    fromCache: false,
    fallback,
  };
}

export async function findOwnedSuggestion(
  userId: string,
  suggestionId: string,
): Promise<ValidatedSuggestion | null> {
  const data = await getAlternativesPageData(userId, { allowGenerate: false });
  return data.suggestions.find((item) => item.id === suggestionId) ?? null;
}
