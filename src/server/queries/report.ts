import "server-only";

import { createHash } from "node:crypto";

import { toIsoDateUtc } from "@/lib/calc";
import {
  currentMonthKey,
  parseMonthKey,
} from "@/lib/history";
import {
  applyReportComments,
  buildMonthlyReportNumbers,
  buildReportModelPayload,
  buildYearSummary,
  cachedReportSchema,
  isReportInsightHash,
  reportInsightHash,
  ruleReportComments,
  validateReportComments,
  type CachedReport,
  type MonthlyReportNumbers,
  type ReportHealthItem,
  type YearSummary,
} from "@/lib/report";
import { visibleCatalogPlans } from "@/lib/subscription";
import { prisma } from "@/server/db";
import {
  dailyQuotaLimit,
  generateReportComments,
  isAiConfigured,
} from "@/server/ai/client";
import { consumeDailyQuota, consumeRateLimit } from "@/server/rate-limit";
import { getUserFxRates, type UserFxSnapshot } from "@/server/queries/fx";
import { loadPortfolio } from "@/server/queries/portfolio";
import { getUserSettings } from "@/server/queries/settings";
import { getLocale } from "@/server/i18n";

export type MonthlyReportPageData = {
  rates: UserFxSnapshot;
  monthKey: string;
  numbers: MonthlyReportNumbers;
  summary: string;
  health: ReportHealthItem[];
  source: "ai" | "rules";
  fromCache: boolean;
  fallback: boolean;
  quotaExceeded: boolean;
  rateLimited: boolean;
  countOwnShareOnly: boolean;
  hasSubscriptions: boolean;
};

export type YearReportPageData = {
  rates: UserFxSnapshot;
  summary: YearSummary;
  countOwnShareOnly: boolean;
  hasSubscriptions: boolean;
};

function fingerprintOf(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export async function getMonthlyReportPageData(
  userId: string,
  monthKey: string,
  now: Date = new Date(),
): Promise<MonthlyReportPageData> {
  const parsed = parseMonthKey(monthKey) ? monthKey : currentMonthKey(now);
  const [portfolio, rates, locale] = await Promise.all([
    loadPortfolio(userId, now),
    getUserFxRates(userId),
    getLocale(),
  ]);

  const numbers = buildMonthlyReportNumbers({
    monthKey: parsed,
    historySubs: portfolio.historySubs,
    priceHistory: portfolio.priceHistory,
    valueInputs: portfolio.valueInputs,
    rates,
    now,
  });

  const catalogNames = Object.fromEntries(
    portfolio.items.map((item) => [item.id, item.catalogServiceName]),
  );
  const plans = Object.fromEntries(
    portfolio.items.map((item) => [item.id, item.planName]),
  );
  const payload = buildReportModelPayload({
    locale,
    currency: rates.base,
    monthKey: parsed,
    numbers,
    catalogNames,
    plans,
  });
  const fingerprint = fingerprintOf({
    payload,
    countOwnShareOnly: portfolio.countOwnShareOnly,
    currency: rates.base,
    ratesDateIso: rates.dateIso,
  });
  const inputHash = reportInsightHash("month", parsed, fingerprint);

  const emptyComments = ruleReportComments(numbers.health, numbers.comparison);
  const base = {
    rates,
    monthKey: parsed,
    numbers,
    countOwnShareOnly: portfolio.countOwnShareOnly,
    hasSubscriptions: portfolio.items.length > 0,
    quotaExceeded: false,
    rateLimited: false,
  };

  if (!numbers.hasData) {
    return {
      ...base,
      summary: "",
      health: numbers.health,
      source: "rules",
      fromCache: false,
      fallback: false,
    };
  }

  const cachedRow = await prisma.aiInsight.findUnique({
    where: { userId_inputHash: { userId, inputHash } },
    select: { payload: true, inputHash: true },
  });

  if (cachedRow && isReportInsightHash(cachedRow.inputHash)) {
    const cached = cachedReportSchema.safeParse(cachedRow.payload);
    if (cached.success) {
      const applied = applyReportComments(numbers.health, cached.data.comments);
      return {
        ...base,
        summary: applied.summary,
        health: applied.health,
        source: cached.data.source,
        fromCache: true,
        fallback: cached.data.source !== "ai",
      };
    }
  }

  const rules = (): CachedReport => ({
    source: "rules",
    comments: emptyComments,
  });

  if (!isAiConfigured()) {
    const applied = applyReportComments(numbers.health, emptyComments);
    return {
      ...base,
      summary: applied.summary,
      health: applied.health,
      source: "rules",
      fromCache: false,
      fallback: true,
    };
  }

  const dayIso = toIsoDateUtc(now);
  if (!consumeRateLimit(`ai:${userId}`, 10, 60_000)) {
    const applied = applyReportComments(numbers.health, emptyComments);
    return {
      ...base,
      summary: applied.summary,
      health: applied.health,
      source: "rules",
      fromCache: false,
      fallback: true,
      rateLimited: true,
    };
  }

  if (!consumeDailyQuota(`ai:${userId}`, dailyQuotaLimit(), dayIso)) {
    const applied = applyReportComments(numbers.health, emptyComments);
    return {
      ...base,
      summary: applied.summary,
      health: applied.health,
      source: "rules",
      fromCache: false,
      fallback: true,
      quotaExceeded: true,
    };
  }

  const generated = await generateReportComments(payload);
  const allowed = new Set(numbers.health.map((item) => item.id));
  const comments = generated
    ? validateReportComments(generated, allowed)
    : null;
  const stored: CachedReport = comments
    ? { source: "ai", comments }
    : rules();

  if (stored.source === "ai") {
    await prisma.aiInsight.upsert({
      where: { userId_inputHash: { userId, inputHash } },
      create: { userId, inputHash, payload: stored },
      update: { payload: stored },
    });
  }

  const applied = applyReportComments(numbers.health, stored.comments);
  return {
    ...base,
    summary: applied.summary,
    health: applied.health,
    source: stored.source,
    fromCache: false,
    fallback: stored.source !== "ai",
  };
}

export async function getYearReportPageData(
  userId: string,
  year: number,
  now: Date = new Date(),
): Promise<YearReportPageData> {
  const [portfolio, rates] = await Promise.all([
    loadPortfolio(userId, now),
    getUserFxRates(userId),
  ]);

  const usageById = Object.fromEntries(
    portfolio.valueInputs.map((item) => [
      item.id,
      { name: item.name, usageCount: item.usageCount },
    ]),
  );

  return {
    rates,
    summary: buildYearSummary({
      year,
      historySubs: portfolio.historySubs,
      priceHistory: portfolio.priceHistory,
      usageById,
      rates,
      now,
    }),
    countOwnShareOnly: portfolio.countOwnShareOnly,
    hasSubscriptions: portfolio.items.length > 0,
  };
}

export async function getSimulatorPageData(userId: string) {
  const [portfolio, rates, settings] = await Promise.all([
    loadPortfolio(userId),
    getUserFxRates(userId),
    getUserSettings(userId),
  ]);
  const isStudent = settings?.isStudent ?? false;

  return {
    rates,
    countOwnShareOnly: portfolio.countOwnShareOnly,
    items: portfolio.items
      .filter((item) => item.status === "ACTIVE" || item.status === "TRIAL")
      .map((item) => ({
        id: item.id,
        name: item.displayName,
        enabled: item.status === "ACTIVE",
        priceMinor: item.countedMinor,
        fullPriceMinor: item.priceMinor,
        currency: item.currency,
        billingCycle: item.billingCycle,
        planName: item.planName,
        status: item.status as "ACTIVE" | "TRIAL",
        plans: visibleCatalogPlans(item.plans, isStudent)
          .filter((plan) => plan.checkedAt && plan.priceMinor > 0)
          .map((plan) => ({
            name: plan.name,
            priceMinor: plan.priceMinor,
            currency: plan.currency,
            billingCycle: plan.billingCycle,
          })),
      })),
  };
}
