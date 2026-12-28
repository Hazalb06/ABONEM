import {
  istanbulTodayUtc,
  roundRatio,
  toBase,
  toMonthly,
  toYearly,
  type BillingCycleValue,
  type CurrencyCode,
  type FxRates,
} from "@/lib/calc";
import { comparePlanCosts } from "@/lib/split";
import {
  daysBetween,
  isUnusedForDays,
  monthlyCostMinor,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";

/**
 * Değer skoru (0–100), tek yerde:
 *
 *   skor = kullanım×%40 + maliyet×%30 + önem×%20 + tazelik×%10
 *   aynı işi gören başka abonelik varsa 10 puan düşülür.
 *
 * - Kullanım: ayda 30 kez = 100, 0 kez = 0.
 * - Maliyet: kullanım başı 0 ₺ = 100; 200 ₺ ve üzeri = 0. Hiç kullanılmadıysa 0.
 * - Önem: 1 yıldız = 20, 5 yıldız = 100. Girilmediyse 3 kabul edilir.
 * - Tazelik: bugün kullanıldıysa 100, 30 gün önce 0. Kayıt yoksa sıklık tahmininden.
 *
 * Karar sırası:
 * 1. Ücretsiz (0) abonelik → her zaman Sürekli tut
 * 2. Kullanım bilgisi yoksa İptal et önerilmez
 * 3. Skor < 40 veya 30+ gün kullanılmamış → İptal et
 * 4. Aile planında kişi başı maliyet daha düşükse → Paylaş
 * 5. Skor 40–69 ve kullanım düzensizse → İhtiyaç olunca al
 * 6. Aksi hâlde → Sürekli tut
 *
 * Kâr/zarar çubuğu: kullanıcının biçtiği değer − aylık maliyet.
 * Biçilen değer = aylık maliyet × önem / 3 (3 yıldız maliyete denktir).
 */

export const VALUE_WEIGHTS = {
  usage: 40,
  cost: 30,
  importance: 20,
  freshness: 10,
} as const;

export const SUBSTITUTE_PENALTY = 10;
export const KEEP_MIN_SCORE = 70;
export const CANCEL_BELOW_SCORE = 40;
export const DEFAULT_IMPORTANCE = 3;
export const HIGH_USAGE_MIN = 4;
export const HIGH_COST_TRY_MINOR = 15_000;
export const COST_SCORE_ZERO_AT_TRY_MINOR = 20_000;

export const DECISIONS = ["KEEP", "ON_DEMAND", "SHARE", "CANCEL"] as const;
export type DecisionKind = (typeof DECISIONS)[number];

export const SHARE_SETUP_SECTION_ID = "ortak-abonelik";

/** Paylaş önerisi kaydı değiştirmez; ortak abonelik bölümüne gider. */
export function valueShareSetupHref(subscriptionId: string): string {
  return `/abonelikler/${subscriptionId}#${SHARE_SETUP_SECTION_ID}`;
}

export function valueActionWritesRecord(
  action: "CANCEL" | "ON_DEMAND" | "SHARE" | "YEARLY",
): boolean {
  return action !== "SHARE";
}

export const MATRIX_REGIONS = [
  "valuable",
  "costly-used",
  "cheap-unused",
  "loss",
] as const;
export type MatrixRegion = (typeof MATRIX_REGIONS)[number];

export const DECISION_LABELS: Record<DecisionKind, string> = {
  KEEP: "Sürekli tut",
  ON_DEMAND: "İhtiyaç olunca al",
  SHARE: "Paylaş",
  CANCEL: "İptal et",
};

export const REGION_LABELS: Record<MatrixRegion, string> = {
  valuable: "Değerli",
  "costly-used": "Pahalı ama kullanılıyor",
  "cheap-unused": "Ucuz ama gereksiz",
  loss: "Zarar",
};

/** Aynı işi gören servis kümeleri. YouTube Premium müzik de sunar. */
export const OVERLAP_GROUPS: ReadonlyArray<{
  id: string;
  slugs: readonly string[];
}> = [
  {
    id: "muzik",
    slugs: [
      "spotify",
      "apple-music",
      "youtube-music",
      "youtube-premium",
      "deezer",
      "tidal",
      "amazon-music",
    ],
  },
  {
    id: "video",
    slugs: [
      "netflix",
      "disney-plus",
      "youtube-premium",
      "amazon-prime",
      "hbo-max",
      "apple-tv-plus",
      "exxen",
      "tabii",
      "gain",
      "tod",
      "blutv",
      "mubi",
    ],
  },
  {
    id: "bulut",
    slugs: ["icloud-plus", "google-one", "dropbox", "onedrive"],
  },
  {
    id: "yapay-zeka",
    slugs: [
      "chatgpt-plus",
      "claude-pro",
      "gemini",
      "grok",
      "perplexity",
      "github-copilot",
      "cursor",
      "microsoft-copilot",
    ],
  },
];

export type CatalogPlanHint = {
  name: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  maxMembers: number;
  isStudent: boolean;
  checkedAt: string | null;
};

export type ValueInput = {
  id: string;
  name: string;
  serviceSlug: string | null;
  categorySlug: string;
  planName: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  status: UsageStatus;
  autoRenew: boolean;
  usageCount: number;
  frequency: UsageFrequencyValue | null;
  importance: number | null;
  lastUsedAt: Date | null;
  checkInCount30: number;
  plans: CatalogPlanHint[];
  alreadyShared: boolean;
  isMandatory?: boolean;
};

export type ScoreBreakdown = {
  usage: number;
  cost: number;
  importance: number;
  freshness: number;
  substitutePenalty: number;
  total: number;
};

export type YearlyOffer = {
  planName: string;
  monthlySaveMinor: number;
  yearlySaveMinor: number;
};

export type ShareOffer = {
  planName: string;
  maxMembers: number;
  perPersonMinor: number;
  individualMonthlyMinor: number;
  familyMonthlyMinor: number;
};

export type ReasonPart =
  | { kind: "free" }
  | { kind: "trial" }
  | { kind: "no-usage" }
  | { kind: "unused" }
  | { kind: "never-used" }
  | { kind: "low-score"; score: number }
  | { kind: "keep"; score: number }
  | { kind: "on-demand" }
  | {
      kind: "share";
      members: number;
      individualMinor: number;
      familyPerPersonMinor: number;
    }
  | { kind: "uses"; count: number; costPerUseMinor: number | null }
  | { kind: "yearly"; saveMinor: number };

export type SubscriptionValue = {
  id: string;
  name: string;
  score: number;
  breakdown: ScoreBreakdown;
  decision: DecisionKind;
  reasons: ReasonPart[];
  trialWarning: boolean;
  hasUsageInfo: boolean;
  monthlyMinor: number | null;
  yearlyMinor: number | null;
  usageCount: number;
  perceivedValueMinor: number | null;
  profitMinor: number | null;
  region: MatrixRegion;
  yearlyOffer: YearlyOffer | null;
  shareOffer: ShareOffer | null;
  cancelGuide: boolean;
};

export type OverlapWarning = {
  groupId: string;
  names: string[];
};

export type ValueReport = {
  items: SubscriptionValue[];
  overlaps: OverlapWarning[];
  cancelMonthlyMinor: number;
  cancelYearlyMinor: number;
  missingRate: boolean;
};

function clampScore(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function hasUsageInfo(input: {
  frequency: UsageFrequencyValue | null;
  lastUsedAt: Date | null;
  checkInCount30: number;
}): boolean {
  return (
    input.frequency !== null ||
    input.lastUsedAt !== null ||
    input.checkInCount30 > 0
  );
}

export function isIrregularUsage(input: {
  frequency: UsageFrequencyValue | null;
  usageCount: number;
}): boolean {
  if (
    input.frequency === "RARELY" ||
    input.frequency === "NEVER" ||
    input.frequency === "MONTHLY_FEW"
  ) {
    return true;
  }

  return input.frequency === null && input.usageCount <= 3;
}

function usageScore(usageCount: number): number {
  return clampScore((Math.max(0, usageCount) / 30) * 100);
}

function toTryMinor(
  amountMinor: number,
  currency: CurrencyCode,
  rates: FxRates,
): number | null {
  return toBase(amountMinor, currency, { ...rates, base: "TRY" });
}

function costScore(
  monthlyMinor: number | null,
  usageCount: number,
  currency: CurrencyCode,
  rates: FxRates,
): number {
  if (usageCount <= 0) {
    return 0;
  }
  if (monthlyMinor === null) {
    return 50;
  }

  const perUse = roundRatio(BigInt(monthlyMinor), BigInt(usageCount));
  const tryMinor = toTryMinor(perUse, currency, rates);
  if (tryMinor === null) {
    return 50;
  }

  return clampScore(100 - (tryMinor / COST_SCORE_ZERO_AT_TRY_MINOR) * 100);
}

function importanceScore(importance: number | null): number {
  const stars = importance ?? DEFAULT_IMPORTANCE;
  return clampScore(stars * 20);
}

function freshnessScore(
  lastUsedAt: Date | null,
  frequency: UsageFrequencyValue | null,
  now: Date,
): number {
  if (lastUsedAt) {
    const days = Math.max(0, daysBetween(lastUsedAt, istanbulTodayUtc(now)));
    return clampScore(100 - (days / 30) * 100);
  }

  switch (frequency) {
    case "DAILY":
      return 100;
    case "WEEKLY_FEW":
      return 75;
    case "MONTHLY_FEW":
      return 50;
    case "RARELY":
      return 25;
    case "NEVER":
      return 0;
    default:
      return 50;
  }
}

export function computeValueScore(
  input: Pick<
    ValueInput,
    | "usageCount"
    | "frequency"
    | "importance"
    | "lastUsedAt"
    | "priceMinor"
    | "currency"
    | "billingCycle"
    | "status"
  > & { monthlyBaseMinor: number | null; hasSubstitute: boolean },
  rates: FxRates,
  now: Date = new Date(),
): ScoreBreakdown {
  if (input.priceMinor === 0) {
    return {
      usage: 100,
      cost: 100,
      importance: 100,
      freshness: 100,
      substitutePenalty: 0,
      total: 100,
    };
  }

  const usage = usageScore(input.usageCount);
  const cost = costScore(
    input.monthlyBaseMinor,
    input.usageCount,
    rates.base ?? "TRY",
    rates,
  );
  const importance = importanceScore(input.importance);
  const freshness = freshnessScore(input.lastUsedAt, input.frequency, now);
  const weighted = Math.round(
    (usage * VALUE_WEIGHTS.usage +
      cost * VALUE_WEIGHTS.cost +
      importance * VALUE_WEIGHTS.importance +
      freshness * VALUE_WEIGHTS.freshness) /
      100,
  );
  const substitutePenalty = input.hasSubstitute ? SUBSTITUTE_PENALTY : 0;

  return {
    usage,
    cost,
    importance,
    freshness,
    substitutePenalty,
    total: clampScore(weighted - substitutePenalty),
  };
}

function monthlyBase(
  input: Pick<
    ValueInput,
    "priceMinor" | "currency" | "billingCycle" | "status"
  >,
  rates: FxRates,
): number | null {
  return toBase(
    monthlyCostMinor({
      priceMinor: input.priceMinor,
      billingCycle: input.billingCycle,
      status: input.status,
    }),
    input.currency,
    rates,
  );
}

function yearlyBase(
  input: Pick<
    ValueInput,
    "priceMinor" | "currency" | "billingCycle" | "status"
  >,
  rates: FxRates,
): number | null {
  if (input.status === "TRIAL") {
    return 0;
  }

  return toBase(
    toYearly(input.priceMinor, input.billingCycle),
    input.currency,
    rates,
  );
}

function planMonthlyBase(plan: CatalogPlanHint, rates: FxRates): number | null {
  if (!plan.checkedAt || plan.priceMinor <= 0) {
    return null;
  }

  return toBase(
    toMonthly(plan.priceMinor, plan.billingCycle),
    plan.currency,
    rates,
  );
}

function currentPlanMembers(input: ValueInput): number {
  const match = input.plans.find((plan) => plan.name === input.planName);
  return match?.maxMembers ?? 1;
}

export function findShareOffer(
  input: ValueInput,
  rates: FxRates,
): ShareOffer | null {
  if (
    input.priceMinor === 0 ||
    input.alreadyShared ||
    currentPlanMembers(input) > 1
  ) {
    return null;
  }

  const currentMonthly = monthlyBase(input, rates);
  if (currentMonthly === null || currentMonthly <= 0) {
    return null;
  }

  let best: ShareOffer | null = null;

  for (const plan of input.plans) {
    if (plan.maxMembers <= 1 || plan.isStudent || !plan.checkedAt) {
      continue;
    }

    const monthly = planMonthlyBase(plan, rates);
    if (monthly === null) {
      continue;
    }

    const perPerson = roundRatio(BigInt(monthly), BigInt(plan.maxMembers));
    if (perPerson >= currentMonthly) {
      continue;
    }

    if (!best || perPerson < best.perPersonMinor) {
      best = {
        planName: plan.name,
        maxMembers: plan.maxMembers,
        perPersonMinor: perPerson,
        individualMonthlyMinor: currentMonthly,
        familyMonthlyMinor: monthly,
      };
    }
  }

  return best;
}

export function findPlanComparison(
  input: Pick<ValueInput, "plans">,
  rates: FxRates,
): {
  individualName: string;
  familyName: string;
  individualMonthlyMinor: number;
  familyMonthlyMinor: number;
  familyMembers: number;
  familyPerPersonMinor: number;
  familyCheaper: boolean;
} | null {
  const verified = input.plans.filter(
    (plan) => plan.checkedAt && !plan.isStudent,
  );

  let individual: { name: string; monthlyMinor: number } | null = null;
  let family: {
    name: string;
    monthlyMinor: number;
    maxMembers: number;
    perPersonMinor: number;
  } | null = null;

  for (const plan of verified) {
    const monthly = planMonthlyBase(plan, rates);
    if (monthly === null) {
      continue;
    }
    if (plan.maxMembers <= 1) {
      if (!individual || monthly < individual.monthlyMinor) {
        individual = { name: plan.name, monthlyMinor: monthly };
      }
    } else {
      const perPersonMinor = roundRatio(
        BigInt(monthly),
        BigInt(plan.maxMembers),
      );
      if (!family || perPersonMinor < family.perPersonMinor) {
        family = {
          name: plan.name,
          monthlyMinor: monthly,
          maxMembers: plan.maxMembers,
          perPersonMinor,
        };
      }
    }
  }

  if (!individual || !family) {
    return null;
  }

  const compared = comparePlanCosts({
    individualMonthlyMinor: individual.monthlyMinor,
    familyMonthlyMinor: family.monthlyMinor,
    familyMembers: family.maxMembers,
  });

  return {
    individualName: individual.name,
    familyName: family.name,
    individualMonthlyMinor: compared.individualPerPersonMinor,
    familyMonthlyMinor: family.monthlyMinor,
    familyMembers: family.maxMembers,
    familyPerPersonMinor: compared.familyPerPersonMinor,
    familyCheaper: compared.familyCheaper,
  };
}

function yearlyNameCandidates(planName: string): string[] {
  const trimmed = planName.trim();
  return [
    `${trimmed} yıllık`,
    trimmed.replace(/aylık$/i, "yıllık"),
    "Yıllık",
    "Bireysel yıllık",
  ];
}

export function findYearlyOffer(
  input: ValueInput,
  rates: FxRates,
): YearlyOffer | null {
  if (input.billingCycle === "YEARLY" || input.priceMinor === 0) {
    return null;
  }

  const currentMonthly = monthlyBase({ ...input, status: "ACTIVE" }, rates);
  const currentYearly = toBase(
    toYearly(input.priceMinor, input.billingCycle),
    input.currency,
    rates,
  );
  if (currentMonthly === null || currentYearly === null) {
    return null;
  }

  const members = currentPlanMembers(input);
  const candidates = yearlyNameCandidates(input.planName);
  let best: YearlyOffer | null = null;

  for (const plan of input.plans) {
    if (
      plan.billingCycle !== "YEARLY" ||
      plan.isStudent ||
      plan.maxMembers !== members ||
      !plan.checkedAt
    ) {
      continue;
    }

    const named = candidates.some(
      (name) =>
        name.toLocaleLowerCase("tr-TR") ===
        plan.name.toLocaleLowerCase("tr-TR"),
    );
    if (
      !named &&
      input.plans.filter(
        (item) => item.billingCycle === "YEARLY" && item.maxMembers === members,
      ).length > 1
    ) {
      continue;
    }

    const yearly = toBase(plan.priceMinor, plan.currency, rates);
    if (yearly === null || yearly >= currentYearly) {
      continue;
    }

    const yearlySave = currentYearly - yearly;
    const monthlySave = currentMonthly - roundRatio(BigInt(yearly), BigInt(12));
    if (monthlySave <= 0) {
      continue;
    }

    if (!best || monthlySave > best.monthlySaveMinor) {
      best = {
        planName: plan.name,
        monthlySaveMinor: monthlySave,
        yearlySaveMinor: yearlySave,
      };
    }
  }

  return best;
}

export function matrixRegion(
  monthlyMinor: number | null,
  usageCount: number,
  highCostMinor: number,
): MatrixRegion {
  const costly = (monthlyMinor ?? 0) >= highCostMinor;
  const used = usageCount >= HIGH_USAGE_MIN;

  if (!costly && used) {
    return "valuable";
  }
  if (costly && used) {
    return "costly-used";
  }
  if (!costly && !used) {
    return "cheap-unused";
  }
  return "loss";
}

export function perceivedValueMinor(
  monthlyMinor: number,
  importance: number | null,
): number {
  const stars = importance ?? DEFAULT_IMPORTANCE;
  return roundRatio(BigInt(monthlyMinor) * BigInt(stars), BigInt(3));
}

function overlapKeys(input: ValueInput): string[] {
  const keys = [`kategori:${input.categorySlug}`];
  if (input.serviceSlug) {
    for (const group of OVERLAP_GROUPS) {
      if (group.slugs.includes(input.serviceSlug)) {
        keys.push(`grup:${group.id}`);
      }
    }
  }
  return keys;
}

export function findSubstituteIds(items: ValueInput[]): Set<string> {
  const buckets = new Map<string, string[]>();

  for (const item of items) {
    if (item.status !== "ACTIVE" && item.status !== "TRIAL") {
      continue;
    }
    for (const key of overlapKeys(item)) {
      const list = buckets.get(key) ?? [];
      list.push(item.id);
      buckets.set(key, list);
    }
  }

  const substitutes = new Set<string>();
  for (const ids of buckets.values()) {
    const unique = [...new Set(ids)];
    if (unique.length < 2) {
      continue;
    }
    for (const id of unique) {
      substitutes.add(id);
    }
  }

  return substitutes;
}

export function findOverlaps(items: ValueInput[]): OverlapWarning[] {
  const groups = new Map<string, string[]>();

  for (const item of items) {
    if (item.status !== "ACTIVE" && item.status !== "TRIAL") {
      continue;
    }
    if (item.serviceSlug) {
      for (const group of OVERLAP_GROUPS) {
        if (group.slugs.includes(item.serviceSlug)) {
          const names = groups.get(group.id) ?? [];
          names.push(item.name);
          groups.set(group.id, names);
        }
      }
    }
  }

  const warnings: OverlapWarning[] = [];
  for (const [groupId, names] of groups) {
    const unique = [...new Set(names)];
    if (unique.length >= 2) {
      warnings.push({ groupId, names: unique });
    }
  }

  const byCategory = new Map<string, string[]>();
  for (const item of items) {
    if (item.status !== "ACTIVE" && item.status !== "TRIAL") {
      continue;
    }
    const names = byCategory.get(item.categorySlug) ?? [];
    names.push(item.name);
    byCategory.set(item.categorySlug, names);
  }

  for (const [slug, names] of byCategory) {
    const unique = [...new Set(names)];
    if (unique.length < 2) {
      continue;
    }
    const already = warnings.some(
      (warning) =>
        warning.names.length === unique.length &&
        warning.names.every((name) => unique.includes(name)),
    );
    if (!already) {
      warnings.push({ groupId: `kategori:${slug}`, names: unique });
    }
  }

  return warnings;
}

function decide(options: {
  input: ValueInput;
  score: number;
  shareOffer: ShareOffer | null;
  monthlyMinor: number | null;
  now: Date;
}): { decision: DecisionKind; reasons: ReasonPart[]; trialWarning: boolean } {
  const { input, score, shareOffer, monthlyMinor, now } = options;
  const usageKnown = hasUsageInfo(input);
  const trialWarning = input.status === "TRIAL";
  const unused = isUnusedForDays(input.lastUsedAt, now);
  const reasons: ReasonPart[] = [];

  if (input.priceMinor === 0) {
    reasons.push({ kind: "free" });
    if (trialWarning) {
      reasons.push({ kind: "trial" });
    }
    return { decision: "KEEP", reasons, trialWarning };
  }

  if (trialWarning) {
    reasons.push({ kind: "trial" });
  }

  if (!usageKnown) {
    reasons.push({ kind: "no-usage" });
    if (shareOffer) {
      reasons.push({
        kind: "share",
        members: shareOffer.maxMembers,
        individualMinor: shareOffer.individualMonthlyMinor,
        familyPerPersonMinor: shareOffer.perPersonMinor,
      });
      return { decision: "SHARE", reasons, trialWarning };
    }
    reasons.push({ kind: "keep", score });
    return { decision: "KEEP", reasons, trialWarning };
  }

  const costPerUse =
    monthlyMinor !== null && input.usageCount > 0
      ? roundRatio(BigInt(monthlyMinor), BigInt(input.usageCount))
      : null;
  reasons.push({
    kind: "uses",
    count: input.usageCount,
    costPerUseMinor: costPerUse,
  });

  if (input.usageCount <= 0) {
    reasons.push({ kind: "never-used" });
  }
  if (unused) {
    reasons.push({ kind: "unused" });
  }

  // Deneme bitmeden iptal önerilmez; uyarı yeter.
  if (
    !trialWarning &&
    (score < CANCEL_BELOW_SCORE || unused || input.usageCount <= 0)
  ) {
    reasons.push({ kind: "low-score", score });
    return { decision: "CANCEL", reasons, trialWarning };
  }

  if (shareOffer) {
    reasons.push({
      kind: "share",
      members: shareOffer.maxMembers,
      individualMinor: shareOffer.individualMonthlyMinor,
      familyPerPersonMinor: shareOffer.perPersonMinor,
    });
    return { decision: "SHARE", reasons, trialWarning };
  }

  if (
    score >= CANCEL_BELOW_SCORE &&
    score < KEEP_MIN_SCORE &&
    isIrregularUsage(input)
  ) {
    reasons.push({ kind: "on-demand" });
    return { decision: "ON_DEMAND", reasons, trialWarning };
  }

  reasons.push({ kind: "keep", score });
  return { decision: "KEEP", reasons, trialWarning };
}

export function evaluateSubscription(
  input: ValueInput,
  options: {
    rates: FxRates;
    hasSubstitute: boolean;
    highCostMinor: number;
    now?: Date;
  },
): SubscriptionValue {
  const now = options.now ?? new Date();
  const monthlyMinor = monthlyBase(input, options.rates);
  const yearlyMinor = yearlyBase(input, options.rates);
  const breakdown = computeValueScore(
    {
      ...input,
      monthlyBaseMinor: monthlyMinor,
      hasSubstitute: options.hasSubstitute,
    },
    options.rates,
    now,
  );
  const shareOffer = findShareOffer(input, options.rates);
  const yearlyOffer = findYearlyOffer(input, options.rates);
  const decided = decide({
    input,
    score: breakdown.total,
    shareOffer,
    monthlyMinor,
    now,
  });

  if (yearlyOffer) {
    decided.reasons.push({
      kind: "yearly",
      saveMinor: yearlyOffer.monthlySaveMinor,
    });
  }

  const perceived =
    monthlyMinor === null
      ? null
      : perceivedValueMinor(monthlyMinor, input.importance);

  return {
    id: input.id,
    name: input.name,
    score: breakdown.total,
    breakdown,
    decision: decided.decision,
    reasons: decided.reasons,
    trialWarning: decided.trialWarning,
    hasUsageInfo: hasUsageInfo(input),
    monthlyMinor,
    yearlyMinor,
    usageCount: input.usageCount,
    perceivedValueMinor: perceived,
    profitMinor:
      perceived === null || monthlyMinor === null
        ? null
        : perceived - monthlyMinor,
    region: matrixRegion(monthlyMinor, input.usageCount, options.highCostMinor),
    yearlyOffer,
    shareOffer,
    cancelGuide: decided.decision === "CANCEL",
  };
}

export function highCostThreshold(rates: FxRates): number {
  return toBase(HIGH_COST_TRY_MINOR, "TRY", rates) ?? HIGH_COST_TRY_MINOR;
}

export function buildValueReport(
  inputs: ValueInput[],
  rates: FxRates,
  now: Date = new Date(),
): ValueReport {
  const active = inputs.filter(
    (item) =>
      (item.status === "ACTIVE" || item.status === "TRIAL") &&
      item.isMandatory !== true,
  );
  const substitutes = findSubstituteIds(active);
  const highCostMinor = highCostThreshold(rates);
  const items = active.map((input) =>
    evaluateSubscription(input, {
      rates,
      hasSubstitute: substitutes.has(input.id),
      highCostMinor,
      now,
    }),
  );

  let cancelMonthlyMinor = 0;
  let cancelYearlyMinor = 0;
  let missingRate = false;

  for (const item of items) {
    if (item.decision !== "CANCEL") {
      continue;
    }
    if (item.monthlyMinor === null || item.yearlyMinor === null) {
      missingRate = true;
      continue;
    }
    cancelMonthlyMinor += item.monthlyMinor;
    cancelYearlyMinor += item.yearlyMinor;
  }

  if (items.some((item) => item.monthlyMinor === null)) {
    missingRate = true;
  }

  return {
    items,
    overlaps: findOverlaps(active),
    cancelMonthlyMinor,
    cancelYearlyMinor,
    missingRate,
  };
}
