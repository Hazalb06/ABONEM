import { z } from "zod";

import {
  istanbulTodayUtc,
  parseIsoDateUtc,
  parseRateScaled,
  RATE_SCALE,
  roundRatio,
  toIsoDateUtc,
  toMonthly,
  toBase,
  type BillingCycleValue,
  type CurrencyCode,
  type FxRates,
} from "@/lib/calc";
import { subscriptionIdSchema } from "@/lib/subscription";

export const USAGE_WINDOW_DAYS = 30;
export const UNUSED_DAYS = 30;
export const STRIP_WEEKS = 8;
export const STRIP_DAYS = STRIP_WEEKS * 7;
export const DEFAULT_FREQUENCY = "MONTHLY_FEW" as const;

export const USAGE_FREQUENCIES = [
  "DAILY",
  "WEEKLY_FEW",
  "MONTHLY_FEW",
  "RARELY",
  "NEVER",
] as const;

export type UsageFrequencyValue = (typeof USAGE_FREQUENCIES)[number];

export const FREQUENCY_LABELS: Record<UsageFrequencyValue, string> = {
  DAILY: "Her gün",
  WEEKLY_FEW: "Haftada birkaç",
  MONTHLY_FEW: "Ayda birkaç",
  RARELY: "Nadiren",
  NEVER: "Hiç",
};

export const ESTIMATED_MONTHLY_USES: Record<UsageFrequencyValue, number> = {
  DAILY: 30,
  WEEKLY_FEW: 12,
  MONTHLY_FEW: 3,
  RARELY: 1,
  NEVER: 0,
};

export const COST_BANDS = ["cheap", "fair", "expensive"] as const;
export type CostBand = (typeof COST_BANDS)[number];

export const COST_BAND_LABELS: Record<CostBand, string> = {
  cheap: "ucuz",
  fair: "makul",
  expensive: "pahalı",
};

export const CHEAP_MAX_MINOR = 2500;
export const FAIR_MAX_MINOR = 10000;

const DAY_MS = 86_400_000;

export type UsageStatus = "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";

export type CostPerUseResult =
  | {
      kind: "unused";
      monthlyMinor: number;
      usageCount: 0;
    }
  | {
      kind: "cost";
      monthlyMinor: number;
      usageCount: number;
      costPerUseMinor: number;
      /** Kur yoksa null. */
      band: CostBand | null;
    };

export type UsageStripDay = {
  iso: string;
  used: boolean;
};

function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(utcDay(date) + days * DAY_MS);
}

export function daysBetween(from: Date, to: Date): number {
  return Math.round((utcDay(to) - utcDay(from)) / DAY_MS);
}

export function usageDayUtc(date: Date): Date {
  return new Date(utcDay(date));
}

export function usageWindowStart(
  now: Date = new Date(),
  days: number = USAGE_WINDOW_DAYS,
): Date {
  return addUtcDays(istanbulTodayUtc(now), -(days - 1));
}

export function weekStartMonday(now: Date = new Date()): Date {
  const today = istanbulTodayUtc(now);
  const weekday = today.getUTCDay();
  const offset = weekday === 0 ? 6 : weekday - 1;
  return addUtcDays(today, -offset);
}

export function estimatedMonthlyUses(
  frequency: UsageFrequencyValue | null | undefined,
): number {
  return ESTIMATED_MONTHLY_USES[frequency ?? DEFAULT_FREQUENCY];
}

export type UsageBasis = "records" | "estimate" | "assumed";

export const USAGE_BASIS_LABELS: Record<UsageBasis, string> = {
  records: "Son 30 günün kayıtlarına göre",
  estimate: "Senin sıklık tahminine göre",
  assumed: "Tahmini: ayda 3 kullanım varsayıldı",
};

/** İlk kayıttan bugüne 30 gün geçtiyse kayıtlar tam bir ayı temsil eder. */
export function hasFullUsageWindow(
  firstUsedAt: Date | null,
  now: Date = new Date(),
): boolean {
  return (
    firstUsedAt !== null && utcDay(firstUsedAt) <= utcDay(usageWindowStart(now))
  );
}

/**
 * Aylık kullanım: 30 günlük kayıt birikene kadar sıklık tahmini esas alınır,
 * kayıt sayısı tahmini geçtiyse kayıt kullanılır.
 */
export function resolveMonthlyUsage(options: {
  checkInCount30: number;
  fullWindow: boolean;
  frequency: UsageFrequencyValue | null | undefined;
}): { count: number; basis: UsageBasis } {
  const recorded = Math.max(0, options.checkInCount30);
  if (options.fullWindow) {
    return { count: recorded, basis: "records" };
  }

  const estimated = estimatedMonthlyUses(options.frequency);
  if (recorded > estimated) {
    return { count: recorded, basis: "records" };
  }

  return {
    count: estimated,
    basis: options.frequency ? "estimate" : "assumed",
  };
}

export function monthlyCostMinor(options: {
  priceMinor: number;
  billingCycle: BillingCycleValue;
  status: UsageStatus;
}): number {
  if (options.status === "TRIAL") {
    return 0;
  }

  return toMonthly(options.priceMinor, options.billingCycle);
}

export function monthlyCostBaseMinor(
  options: {
    priceMinor: number;
    currency: CurrencyCode;
    billingCycle: BillingCycleValue;
    status: UsageStatus;
  },
  rates: FxRates,
): number | null {
  return toBase(monthlyCostMinor(options), options.currency, rates);
}

/** Sınırlar TL kuruştur. */
export function costBand(costPerUseMinor: number): CostBand {
  if (costPerUseMinor <= CHEAP_MAX_MINOR) {
    return "cheap";
  }
  if (costPerUseMinor <= FAIR_MAX_MINOR) {
    return "fair";
  }
  return "expensive";
}

export function costPerUse(
  monthlyMinor: number,
  usageCount: number,
  tryRate: string | null = "1",
): CostPerUseResult {
  if (!Number.isInteger(monthlyMinor) || !Number.isInteger(usageCount)) {
    throw new Error("Kullanım hesabı tam sayı ister.");
  }

  if (usageCount <= 0) {
    return { kind: "unused", monthlyMinor, usageCount: 0 };
  }

  const costPerUseMinor = roundRatio(BigInt(monthlyMinor), BigInt(usageCount));
  const scaled = tryRate ? parseRateScaled(tryRate) : null;
  return {
    kind: "cost",
    monthlyMinor,
    usageCount,
    costPerUseMinor,
    band: scaled
      ? costBand(roundRatio(BigInt(costPerUseMinor) * scaled, RATE_SCALE))
      : null,
  };
}

export function isUnusedForDays(
  lastUsedAt: Date | null,
  now: Date = new Date(),
  unusedDays: number = UNUSED_DAYS,
): boolean {
  if (!lastUsedAt) {
    return false;
  }

  return daysBetween(lastUsedAt, istanbulTodayUtc(now)) >= unusedDays;
}

export function isFutureUsageDate(
  usedAt: Date,
  now: Date = new Date(),
): boolean {
  return utcDay(usedAt) > utcDay(istanbulTodayUtc(now));
}

export function resolveCheckInDate(
  usedOn: string | undefined,
  now: Date = new Date(),
): { ok: true; date: Date } | { ok: false; error: string } {
  const today = istanbulTodayUtc(now);

  if (!usedOn) {
    return { ok: true, date: today };
  }

  const parsed = parseIsoDateUtc(usedOn);
  if (!parsed) {
    return { ok: false, error: "Geçerli bir tarih seç." };
  }

  if (isFutureUsageDate(parsed, now)) {
    return { ok: false, error: "Gelecek bir tarihe kullanım kaydı eklenemez." };
  }

  return { ok: true, date: parsed };
}

export function usageStripDays(
  usedDates: Date[],
  now: Date = new Date(),
  days: number = STRIP_DAYS,
): UsageStripDay[] {
  const today = istanbulTodayUtc(now);
  const start = addUtcDays(today, -(days - 1));
  const used = new Set(usedDates.map((date) => utcDay(date)));
  const result: UsageStripDay[] = [];

  for (let index = 0; index < days; index += 1) {
    const date = addUtcDays(start, index);
    result.push({
      iso: toIsoDateUtc(date),
      used: used.has(utcDay(date)),
    });
  }

  return result;
}

export function isTrackableStatus(status: UsageStatus): boolean {
  return status === "ACTIVE" || status === "TRIAL";
}

const isoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seç.")
  .refine((value) => parseIsoDateUtc(value) !== null, "Geçerli bir tarih seç.");

export const usageFrequencySchema = z.enum(USAGE_FREQUENCIES);

export const importanceSchema = z
  .number({ error: "Önem derecesi 1 ile 5 arasında olmalı." })
  .int("Önem derecesi 1 ile 5 arasında olmalı.")
  .min(1, "Önem derecesi en az 1 olmalı.")
  .max(5, "Önem derecesi en fazla 5 olabilir.");

export const checkInSchema = z.object({
  subscriptionId: subscriptionIdSchema,
  usedOn: isoDateSchema.optional(),
});

export const usageEstimateSchema = z.object({
  subscriptionId: subscriptionIdSchema,
  frequency: usageFrequencySchema,
  importance: importanceSchema,
});

export const weeklySurveySchema = z.object({
  subscriptionIds: z
    .array(subscriptionIdSchema)
    .max(100, "Bir seferde en fazla 100 abonelik işaretlenebilir."),
});

export type CheckInInput = z.infer<typeof checkInSchema>;
export type UsageEstimateInput = z.infer<typeof usageEstimateSchema>;
export type WeeklySurveyInput = z.infer<typeof weeklySurveySchema>;

export type UsageSnapshot = {
  subscriptionId: string;
  checkInCount30: number;
  fullWindow: boolean;
  lastUsedAt: Date | null;
  checkedInToday: boolean;
  usedThisWeek: boolean;
  frequency: UsageFrequencyValue | null;
  importance: number | null;
  usageCount: number;
};

export function snapshotFor(
  snapshots: Map<string, UsageSnapshot>,
  subscriptionId: string,
): UsageSnapshot {
  return (
    snapshots.get(subscriptionId) ?? {
      subscriptionId,
      checkInCount30: 0,
      fullWindow: false,
      lastUsedAt: null,
      checkedInToday: false,
      usedThisWeek: false,
      frequency: null,
      importance: null,
      usageCount: resolveMonthlyUsage({
        checkInCount30: 0,
        fullWindow: false,
        frequency: null,
      }).count,
    }
  );
}
