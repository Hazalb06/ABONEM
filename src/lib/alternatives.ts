import { z } from "zod";

import {
  roundRatio,
  toBase,
  toMonthly,
  type BillingCycleValue,
  type CurrencyCode,
  type FxRates,
} from "@/lib/calc";
import { visibleCatalogPlans } from "@/lib/subscription";
import {
  monthlyCostMinor,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";
import {
  buildValueReport,
  type CatalogPlanHint,
  type ValueInput,
  type ValueReport,
} from "@/lib/value";

export const SUGGESTION_KINDS = [
  "CHEAPER_PLAN",
  "STUDENT_PLAN",
  "YEARLY",
  "FAMILY",
  "SHARE",
  "SUBSTITUTE",
  "ROTATION",
  "CANCEL",
] as const;

export type SuggestionKind = (typeof SUGGESTION_KINDS)[number];

export const CONFIDENCE_LEVELS = ["low", "medium", "high"] as const;
export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export const TITLE_MAX = 120;
export const REASON_MAX = 400;
export const MAX_SUGGESTIONS = 8;
export const SHARE_SECTION_ID = "ortak-abonelik";

export function shareSetupHref(subscriptionId: string): string {
  return `/abonelikler/${subscriptionId}#${SHARE_SECTION_ID}`;
}

export type CatalogPlanRef = CatalogPlanHint & {
  serviceId: string;
  serviceSlug: string;
  serviceName: string;
  categorySlug: string;
};

export type AlternativeSubscription = {
  id: string;
  /** Ekranda gösterilir; modele gitmez. */
  displayName: string;
  serviceId: string | null;
  serviceSlug: string | null;
  /** Katalog adı. Özel serviste null; kullanıcının yazdığı ad modele gitmez. */
  catalogServiceName: string | null;
  categorySlug: string;
  planName: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  status: UsageStatus;
  usageFrequency: UsageFrequencyValue | null;
  usageCount: number;
  alreadyShared: boolean;
  plans: CatalogPlanHint[];
};

export type ModelSubscription = {
  id: string;
  service: string;
  plan: string;
  amountMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  usageFrequency: UsageFrequencyValue | null;
  usageCount: number;
};

export type ModelCatalogPlan = {
  name: string;
  monthlyMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  maxMembers: number;
  isStudent: boolean;
};

export type ModelCatalogService = {
  slug: string;
  name: string;
  categorySlug: string;
  plans: ModelCatalogPlan[];
};

export type ModelPayload = {
  locale: string;
  isStudent: boolean;
  currency: CurrencyCode;
  subscriptions: ModelSubscription[];
  catalog: ModelCatalogService[];
};

export type InsightFingerprintInput = {
  locale: string;
  isStudent: boolean;
  currency: CurrencyCode;
  ratesDateIso: string | null;
  rates: Record<string, string | null | undefined>;
  catalog: Array<{
    slug: string;
    plans: Array<{
      name: string;
      priceMinor: number;
      currency: string;
      billingCycle: string;
      checkedAt: string | null;
      isStudent: boolean;
    }>;
  }>;
  subscriptions: Array<{
    id: string;
    serviceId: string | null;
    planName: string;
    priceMinor: number;
    currency: string;
    billingCycle: string;
    status: string;
    usageFrequency: string | null;
    usageCount: number;
  }>;
};

export type LlmSuggestion = {
  kind: SuggestionKind;
  subscriptionId: string;
  targetServiceSlug: string | null;
  targetPlanName: string | null;
  rotation: Array<{ serviceSlug: string; months: number }> | null;
  title: string;
  reason: string;
  confidence: ConfidenceLevel;
};

export type ApplyAction =
  | {
      type: "PLAN";
      subscriptionId: string;
      serviceId: string;
      planName: string;
    }
  | {
      type: "SUBSTITUTE";
      subscriptionId: string;
      serviceId: string;
      planName: string;
    }
  | { type: "CANCEL"; subscriptionId: string };

export type ValidatedSuggestion = {
  id: string;
  kind: SuggestionKind;
  subscriptionId: string;
  displayName: string;
  title: string;
  reason: string;
  monthlySaveMinor: number;
  confidence: ConfidenceLevel;
  source: "ai" | "rules";
  apply: ApplyAction | null;
  targetServiceSlug: string | null;
  targetPlanName: string | null;
  rotation: Array<{ serviceSlug: string; months: number }> | null;
};

export const llmSuggestionSchema = z.object({
  kind: z.enum(SUGGESTION_KINDS),
  subscriptionId: z.string().trim().min(1).max(64),
  targetServiceSlug: z.string().trim().min(1).max(60).nullable(),
  targetPlanName: z.string().trim().min(1).max(100).nullable(),
  rotation: z
    .array(
      z.object({
        serviceSlug: z.string().trim().min(1).max(60),
        months: z.number().int().min(1).max(12),
      }),
    )
    .max(6)
    .nullable(),
  title: z.string().trim().min(1).max(TITLE_MAX),
  reason: z.string().trim().min(1).max(REASON_MAX),
  confidence: z.enum(CONFIDENCE_LEVELS),
});

export const llmOutputSchema = z.object({
  suggestions: z.array(llmSuggestionSchema).max(MAX_SUGGESTIONS),
});

export const cachedPayloadSchema = z.object({
  source: z.enum(["ai", "rules"]),
  suggestions: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(SUGGESTION_KINDS),
      subscriptionId: z.string(),
      displayName: z.string(),
      title: z.string(),
      reason: z.string(),
      monthlySaveMinor: z.number().int(),
      confidence: z.enum(CONFIDENCE_LEVELS),
      source: z.enum(["ai", "rules"]),
      targetServiceSlug: z.string().nullable(),
      targetPlanName: z.string().nullable(),
      rotation: z
        .array(
          z.object({
            serviceSlug: z.string(),
            months: z.number().int(),
          }),
        )
        .nullable(),
      apply: z
        .union([
          z.object({
            type: z.literal("PLAN"),
            subscriptionId: z.string(),
            serviceId: z.string(),
            planName: z.string(),
          }),
          z.object({
            type: z.literal("SUBSTITUTE"),
            subscriptionId: z.string(),
            serviceId: z.string(),
            planName: z.string(),
          }),
          z.object({
            type: z.literal("CANCEL"),
            subscriptionId: z.string(),
          }),
        ])
        .nullable(),
    }),
  ),
});

export type CachedPayload = z.infer<typeof cachedPayloadSchema>;

export function clipModelText(value: string, max: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function suggestionId(input: {
  kind: SuggestionKind;
  subscriptionId: string;
  targetServiceSlug?: string | null;
  targetPlanName?: string | null;
}): string {
  return [
    input.kind,
    input.subscriptionId,
    input.targetServiceSlug ?? "",
    input.targetPlanName ?? "",
  ].join(":");
}

export function monthlyInBase(
  priceMinor: number,
  currency: CurrencyCode,
  billingCycle: BillingCycleValue,
  status: UsageStatus,
  rates: FxRates,
): number | null {
  return toBase(
    monthlyCostMinor({ priceMinor, billingCycle, status }),
    currency,
    rates,
  );
}

export function planMonthlyInBase(
  plan: Pick<CatalogPlanHint, "priceMinor" | "currency" | "billingCycle" | "checkedAt">,
  rates: FxRates,
): number | null {
  if (!plan.checkedAt || plan.priceMinor <= 0) {
    return null;
  }

  return toBase(toMonthly(plan.priceMinor, plan.billingCycle), plan.currency, rates);
}

export function verifiedPlansForUser(
  plans: CatalogPlanHint[],
  isStudent: boolean,
): CatalogPlanHint[] {
  return visibleCatalogPlans(plans, isStudent).filter(
    (plan) => Boolean(plan.checkedAt) && plan.priceMinor > 0,
  );
}

/** Modele giden veri: servis, plan, tutar, kullanım. Kişisel alan yok. */
export function buildModelPayload(input: {
  locale: string;
  isStudent: boolean;
  currency: CurrencyCode;
  subscriptions: AlternativeSubscription[];
  catalog: ModelCatalogService[];
}): ModelPayload {
  return {
    locale: input.locale,
    isStudent: input.isStudent,
    currency: input.currency,
    subscriptions: input.subscriptions.map((item) => ({
      id: item.id,
      service: item.catalogServiceName ?? "custom",
      plan: item.planName,
      amountMinor: item.priceMinor,
      currency: item.currency,
      billingCycle: item.billingCycle,
      usageFrequency: item.usageFrequency,
      usageCount: item.usageCount,
    })),
    catalog: input.catalog,
  };
}

export function payloadContainsForbiddenFields(payload: unknown): boolean {
  const text = JSON.stringify(payload).toLowerCase();
  return (
    text.includes("email") ||
    text.includes("customname") ||
    text.includes("notes") ||
    text.includes("sharedmember") ||
    text.includes("salary") ||
    text.includes("maas") ||
    text.includes("maaş")
  );
}

export function buildCatalogForModel(
  services: Array<{
    slug: string;
    name: string;
    categorySlug: string;
    plans: CatalogPlanHint[];
  }>,
  isStudent: boolean,
  rates: FxRates,
): ModelCatalogService[] {
  const catalog: ModelCatalogService[] = [];

  for (const service of services) {
    const plans: ModelCatalogPlan[] = [];
    for (const plan of verifiedPlansForUser(service.plans, isStudent)) {
      const monthlyMinor = planMonthlyInBase(plan, rates);
      if (monthlyMinor === null) {
        continue;
      }
      plans.push({
        name: plan.name,
        monthlyMinor,
        currency: plan.currency,
        billingCycle: plan.billingCycle,
        maxMembers: plan.maxMembers,
        isStudent: plan.isStudent,
      });
    }
    if (plans.length === 0) {
      continue;
    }
    catalog.push({
      slug: service.slug,
      name: service.name,
      categorySlug: service.categorySlug,
      plans,
    });
  }

  return catalog;
}

export function insightFingerprint(input: InsightFingerprintInput): string {
  return JSON.stringify(input);
}

function findPlan(
  plans: CatalogPlanRef[],
  serviceSlug: string,
  planName: string,
): CatalogPlanRef | null {
  return (
    plans.find(
      (plan) => plan.serviceSlug === serviceSlug && plan.name === planName,
    ) ?? null
  );
}

function currentMonthly(
  item: AlternativeSubscription,
  rates: FxRates,
): number | null {
  return monthlyInBase(
    item.priceMinor,
    item.currency,
    item.billingCycle,
    item.status === "TRIAL" ? "ACTIVE" : item.status,
    rates,
  );
}

function cheapestVerifiedPlan(
  plans: CatalogPlanRef[],
  serviceSlug: string,
  rates: FxRates,
): { plan: CatalogPlanRef; monthlyMinor: number } | null {
  let best: { plan: CatalogPlanRef; monthlyMinor: number } | null = null;
  for (const plan of plans) {
    if (plan.serviceSlug !== serviceSlug) {
      continue;
    }
    const monthlyMinor = planMonthlyInBase(plan, rates);
    if (monthlyMinor === null) {
      continue;
    }
    if (!best || monthlyMinor < best.monthlyMinor) {
      best = { plan, monthlyMinor };
    }
  }
  return best;
}

function rotationMonthly(
  rotation: Array<{ serviceSlug: string; months: number }>,
  plans: CatalogPlanRef[],
  rates: FxRates,
): number | null {
  let weighted = 0;
  let months = 0;
  for (const step of rotation) {
    const cheapest = cheapestVerifiedPlan(plans, step.serviceSlug, rates);
    if (!cheapest) {
      return null;
    }
    weighted += cheapest.monthlyMinor * step.months;
    months += step.months;
  }
  if (months <= 0) {
    return null;
  }
  return roundRatio(BigInt(weighted), BigInt(months));
}

export function validateLlmSuggestions(input: {
  raw: unknown;
  subscriptions: AlternativeSubscription[];
  catalogPlans: CatalogPlanRef[];
  isStudent: boolean;
  rates: FxRates;
}): ValidatedSuggestion[] {
  const parsed = llmOutputSchema.safeParse(input.raw);
  if (!parsed.success) {
    return [];
  }

  const byId = new Map(input.subscriptions.map((item) => [item.id, item]));
  const allowedPlans = input.catalogPlans.filter((plan) => {
    if (!plan.checkedAt || plan.priceMinor <= 0) {
      return false;
    }
    if (plan.isStudent && !input.isStudent) {
      return false;
    }
    return true;
  });

  const seen = new Set<string>();
  const valid: ValidatedSuggestion[] = [];

  for (const raw of parsed.data.suggestions) {
    const item = byId.get(raw.subscriptionId);
    if (!item || (item.status !== "ACTIVE" && item.status !== "TRIAL")) {
      continue;
    }

    const current = currentMonthly(item, input.rates);
    if (current === null || current <= 0) {
      continue;
    }

    const title = clipModelText(raw.title, TITLE_MAX);
    const reason = clipModelText(raw.reason, REASON_MAX);
    if (!title || !reason) {
      continue;
    }

    let monthlySaveMinor = 0;
    let apply: ApplyAction | null = null;
    let targetServiceSlug = raw.targetServiceSlug;
    let targetPlanName = raw.targetPlanName;
    let rotation: Array<{ serviceSlug: string; months: number }> | null = null;

    if (raw.kind === "CANCEL") {
      if (item.usageFrequency === null && item.usageCount <= 0) {
        continue;
      }
      monthlySaveMinor = current;
      apply = { type: "CANCEL", subscriptionId: item.id };
    } else if (raw.kind === "ROTATION") {
      const steps = raw.rotation ?? [];
      if (steps.length < 2) {
        continue;
      }
      const slugs = new Set(steps.map((step) => step.serviceSlug));
      if (slugs.size < 2) {
        continue;
      }
      const category = item.categorySlug;
      const allSameCategory = [...slugs].every((slug) =>
        allowedPlans.some(
          (plan) => plan.serviceSlug === slug && plan.categorySlug === category,
        ),
      );
      if (!allSameCategory) {
        continue;
      }
      const rotated = rotationMonthly(steps, allowedPlans, input.rates);
      if (rotated === null || rotated >= current) {
        continue;
      }
      monthlySaveMinor = current - rotated;
      rotation = steps;
    } else {
      const serviceSlug =
        raw.kind === "SUBSTITUTE"
          ? raw.targetServiceSlug
          : (item.serviceSlug ?? raw.targetServiceSlug);
      const planName = raw.targetPlanName;
      if (!serviceSlug || !planName) {
        continue;
      }

      const plan = findPlan(allowedPlans, serviceSlug, planName);
      if (!plan) {
        continue;
      }

      if (raw.kind === "STUDENT_PLAN" && !plan.isStudent) {
        continue;
      }
      if (raw.kind !== "STUDENT_PLAN" && plan.isStudent) {
        continue;
      }
      if (raw.kind === "YEARLY" && plan.billingCycle !== "YEARLY") {
        continue;
      }
      if (
        (raw.kind === "FAMILY" || raw.kind === "SHARE") &&
        plan.maxMembers <= 1
      ) {
        continue;
      }
      if (raw.kind === "SUBSTITUTE") {
        if (!item.serviceSlug || plan.serviceSlug === item.serviceSlug) {
          continue;
        }
        if (plan.categorySlug !== item.categorySlug) {
          continue;
        }
      } else if (item.serviceSlug && plan.serviceSlug !== item.serviceSlug) {
        continue;
      }

      const targetMonthly = planMonthlyInBase(plan, input.rates);
      if (targetMonthly === null) {
        continue;
      }

      if (raw.kind === "SHARE") {
        const perPerson = roundRatio(
          BigInt(targetMonthly),
          BigInt(plan.maxMembers),
        );
        if (perPerson >= current) {
          continue;
        }
        monthlySaveMinor = current - perPerson;
      } else {
        if (targetMonthly >= current) {
          continue;
        }
        monthlySaveMinor = current - targetMonthly;
      }

      if (!item.serviceId && raw.kind !== "SUBSTITUTE") {
        continue;
      }

      apply =
        raw.kind === "SHARE"
          ? null
          : raw.kind === "SUBSTITUTE"
            ? {
                type: "SUBSTITUTE",
                subscriptionId: item.id,
                serviceId: plan.serviceId,
                planName: plan.name,
              }
            : item.serviceId
              ? {
                  type: "PLAN",
                  subscriptionId: item.id,
                  serviceId: item.serviceId,
                  planName: plan.name,
                }
              : null;

      targetServiceSlug = plan.serviceSlug;
      targetPlanName = plan.name;
    }

    if (monthlySaveMinor <= 0) {
      continue;
    }

    const id = suggestionId({
      kind: raw.kind,
      subscriptionId: item.id,
      targetServiceSlug,
      targetPlanName,
    });
    if (seen.has(id)) {
      continue;
    }
    seen.add(id);

    valid.push({
      id,
      kind: raw.kind,
      subscriptionId: item.id,
      displayName: item.displayName,
      title,
      reason,
      monthlySaveMinor,
      confidence: raw.confidence,
      source: "ai",
      apply,
      targetServiceSlug,
      targetPlanName,
      rotation,
    });
  }

  return valid.slice(0, MAX_SUGGESTIONS);
}

export function toValueInputs(
  subscriptions: AlternativeSubscription[],
): ValueInput[] {
  return subscriptions.map((item) => ({
    id: item.id,
    name: item.displayName,
    serviceSlug: item.serviceSlug,
    categorySlug: item.categorySlug,
    planName: item.planName,
    priceMinor: item.priceMinor,
    currency: item.currency,
    billingCycle: item.billingCycle,
    status: item.status,
    autoRenew: true,
    usageCount: item.usageCount,
    frequency: item.usageFrequency,
    importance: null,
    lastUsedAt: null,
    checkInCount30: item.usageCount,
    plans: item.plans,
    alreadyShared: item.alreadyShared,
  }));
}

/** Faz 11 kural tabanlı raporu öneri kartına çevirir; motor yeniden yazılmaz. */
export function suggestionsFromValueReport(
  report: ValueReport,
  subscriptions: AlternativeSubscription[],
): ValidatedSuggestion[] {
  const byId = new Map(subscriptions.map((item) => [item.id, item]));
  const suggestions: ValidatedSuggestion[] = [];

  for (const item of report.items) {
    const sub = byId.get(item.id);
    if (!sub) {
      continue;
    }

    if (item.decision === "CANCEL" && item.monthlyMinor && item.monthlyMinor > 0) {
      suggestions.push({
        id: suggestionId({ kind: "CANCEL", subscriptionId: item.id }),
        kind: "CANCEL",
        subscriptionId: item.id,
        displayName: sub.displayName,
        title: "Bu aboneliği bırakırsan tasarruf edersin",
        reason: "Kullanımına göre bu aboneliği bırakmayı düşünebilirsin.",
        monthlySaveMinor: item.monthlyMinor,
        confidence: "medium",
        source: "rules",
        apply: { type: "CANCEL", subscriptionId: item.id },
        targetServiceSlug: sub.serviceSlug,
        targetPlanName: null,
        rotation: null,
      });
    }

    if (item.yearlyOffer && item.yearlyOffer.monthlySaveMinor > 0 && sub.serviceId) {
      suggestions.push({
        id: suggestionId({
          kind: "YEARLY",
          subscriptionId: item.id,
          targetServiceSlug: sub.serviceSlug,
          targetPlanName: item.yearlyOffer.planName,
        }),
        kind: "YEARLY",
        subscriptionId: item.id,
        displayName: sub.displayName,
        title: "Yıllık plana geçmeyi düşünebilirsin",
        reason: "Katalogdaki yıllık plan aylık eşdeğerde daha ucuz.",
        monthlySaveMinor: item.yearlyOffer.monthlySaveMinor,
        confidence: "high",
        source: "rules",
        apply: {
          type: "PLAN",
          subscriptionId: item.id,
          serviceId: sub.serviceId,
          planName: item.yearlyOffer.planName,
        },
        targetServiceSlug: sub.serviceSlug,
        targetPlanName: item.yearlyOffer.planName,
        rotation: null,
      });
    }

    if (item.shareOffer && sub.serviceId) {
      const save =
        item.shareOffer.individualMonthlyMinor - item.shareOffer.perPersonMinor;
      if (save > 0) {
        suggestions.push({
          id: suggestionId({
            kind: "SHARE",
            subscriptionId: item.id,
            targetServiceSlug: sub.serviceSlug,
            targetPlanName: item.shareOffer.planName,
          }),
          kind: "SHARE",
          subscriptionId: item.id,
          displayName: sub.displayName,
          title: "Aile planıyla paylaşmayı düşünebilirsin",
          reason: "Kişi başı maliyet aile planında daha düşük.",
          monthlySaveMinor: save,
          confidence: "medium",
          source: "rules",
          apply: null,
          targetServiceSlug: sub.serviceSlug,
          targetPlanName: item.shareOffer.planName,
          rotation: null,
        });
      }
    }
  }

  return suggestions.slice(0, MAX_SUGGESTIONS);
}

export function buildRuleSuggestions(
  subscriptions: AlternativeSubscription[],
  rates: FxRates,
  now: Date = new Date(),
): ValidatedSuggestion[] {
  const report = buildValueReport(toValueInputs(subscriptions), rates, now);
  return suggestionsFromValueReport(report, subscriptions);
}

export function catalogPlanRefs(
  services: Array<{
    id: string;
    slug: string;
    name: string;
    categorySlug: string;
    plans: CatalogPlanHint[];
  }>,
): CatalogPlanRef[] {
  return services.flatMap((service) =>
    service.plans.map((plan) => ({
      ...plan,
      serviceId: service.id,
      serviceSlug: service.slug,
      serviceName: service.name,
      categorySlug: service.categorySlug,
    })),
  );
}

export function revalidateCachedSuggestions(input: {
  payload: unknown;
  subscriptions: AlternativeSubscription[];
  catalogPlans: CatalogPlanRef[];
  isStudent: boolean;
  rates: FxRates;
}): ValidatedSuggestion[] {
  const parsed = cachedPayloadSchema.safeParse(input.payload);
  if (!parsed.success) {
    return [];
  }

  if (parsed.data.source === "rules") {
    return parsed.data.suggestions
      .filter((item) =>
        input.subscriptions.some((sub) => sub.id === item.subscriptionId),
      )
      .map((item) =>
        item.kind === "SHARE" ? { ...item, apply: null } : item,
      );
  }

  return validateLlmSuggestions({
    raw: {
      suggestions: parsed.data.suggestions.map((item) => ({
        kind: item.kind,
        subscriptionId: item.subscriptionId,
        targetServiceSlug: item.targetServiceSlug,
        targetPlanName: item.targetPlanName,
        rotation: item.rotation,
        title: item.title,
        reason: item.reason,
        confidence: item.confidence,
      })),
    },
    subscriptions: input.subscriptions,
    catalogPlans: input.catalogPlans,
    isStudent: input.isStudent,
    rates: input.rates,
  });
}

export async function loadCachedOrGenerate<T>(options: {
  read: () => Promise<T | null>;
  generate: () => Promise<T>;
  write: (value: T) => Promise<void>;
}): Promise<{ value: T; fromCache: boolean; generated: boolean }> {
  const cached = await options.read();
  if (cached !== null) {
    return { value: cached, fromCache: true, generated: false };
  }

  const value = await options.generate();
  await options.write(value);
  return { value, fromCache: false, generated: true };
}

export function aiEndpointStatus(input: {
  loggedIn: boolean;
  premium: boolean;
}): 401 | 403 | 200 {
  if (!input.loggedIn) {
    return 401;
  }
  if (!input.premium) {
    return 403;
  }
  return 200;
}
