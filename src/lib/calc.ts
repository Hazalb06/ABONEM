import { addMonths, addWeeks, addYears } from "date-fns";

export const BILLING_CYCLES = [
  "WEEKLY",
  "MONTHLY",
  "QUARTERLY",
  "YEARLY",
] as const;

export type BillingCycleValue = (typeof BILLING_CYCLES)[number];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_ADVANCE_STEPS = 2400;

function utcFromParts(year: number, monthIndex: number, day: number): Date {
  return new Date(Date.UTC(year, monthIndex, day));
}

function localCalendarFromUtc(date: Date): Date {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function utcFromLocalCalendar(date: Date): Date {
  return utcFromParts(date.getFullYear(), date.getMonth(), date.getDate());
}

export function parseIsoDateUtc(value: string): Date | null {
  if (!ISO_DATE.test(value)) {
    return null;
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = utcFromParts(year, month - 1, day);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function toIsoDateUtc(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function istanbulTodayUtc(now: Date = new Date()): Date {
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  const parsed = parseIsoDateUtc(iso);
  if (!parsed) {
    throw new Error("Bugünün tarihi hesaplanamadı.");
  }

  return parsed;
}

function clampedDay(year: number, monthIndex: number, day: number): number {
  const lastDay = utcFromParts(year, monthIndex + 1, 0).getUTCDate();
  return Math.min(day, lastDay);
}

function withAnchorDay(date: Date, anchorDay: number): Date {
  const year = date.getUTCFullYear();
  const monthIndex = date.getUTCMonth();
  return utcFromParts(
    year,
    monthIndex,
    clampedDay(year, monthIndex, anchorDay),
  );
}

/**
 * Kısa aylarda 28'e çekilen yenileme, sonraki ayda asıl gününe dönmelidir.
 * Kayıtlı tarih başlangıç gününün kırpılmış hâliyse başlangıç günü esas alınır;
 * kullanıcı başka bir gün seçtiyse o gün korunur.
 */
export function renewalAnchorDay(startDate: Date, renewalDate: Date): number {
  const startDay = startDate.getUTCDate();
  const renewalDay = renewalDate.getUTCDate();
  const expected = clampedDay(
    renewalDate.getUTCFullYear(),
    renewalDate.getUTCMonth(),
    startDay,
  );
  return renewalDay === expected ? startDay : renewalDay;
}

export function addBillingCycle(
  date: Date,
  cycle: BillingCycleValue,
  anchorDay: number = date.getUTCDate(),
): Date {
  const local = localCalendarFromUtc(date);

  switch (cycle) {
    case "WEEKLY":
      return utcFromLocalCalendar(addWeeks(local, 1));
    case "MONTHLY":
      return withAnchorDay(
        utcFromLocalCalendar(addMonths(local, 1)),
        anchorDay,
      );
    case "QUARTERLY":
      return withAnchorDay(
        utcFromLocalCalendar(addMonths(local, 3)),
        anchorDay,
      );
    case "YEARLY":
      return withAnchorDay(utcFromLocalCalendar(addYears(local, 1)), anchorDay);
  }
}

export function advanceRenewalToFuture(
  renewalDate: Date,
  cycle: BillingCycleValue,
  now: Date = new Date(),
  anchorDay: number = renewalDate.getUTCDate(),
): Date {
  const today = istanbulTodayUtc(now);
  let next = renewalDate;
  let steps = 0;

  while (next.getTime() < today.getTime() && steps < MAX_ADVANCE_STEPS) {
    next = addBillingCycle(next, cycle, anchorDay);
    steps += 1;
  }

  return next;
}

export function computeNextRenewalDate(options: {
  startDate: Date;
  cycle: BillingCycleValue;
  nextRenewalDate?: Date | null;
  now?: Date;
}): Date {
  const now = options.now ?? new Date();

  if (options.nextRenewalDate) {
    return advanceRenewalToFuture(
      options.nextRenewalDate,
      options.cycle,
      now,
      renewalAnchorDay(options.startDate, options.nextRenewalDate),
    );
  }

  const firstRenewal = addBillingCycle(options.startDate, options.cycle);
  return advanceRenewalToFuture(
    firstRenewal,
    options.cycle,
    now,
    options.startDate.getUTCDate(),
  );
}

export const CURRENCY_CODES = [
  "TRY",
  "USD",
  "EUR",
  "GBP",
  "CHF",
  "CAD",
  "AUD",
  "SEK",
  "NOK",
  "DKK",
  "JPY",
  "KRW",
  "CNY",
  "RUB",
  "SAR",
  "AED",
  "QAR",
  "AZN",
] as const;
export type CurrencyCode = (typeof CURRENCY_CODES)[number];

export type ForeignCurrency = Exclude<CurrencyCode, "TRY">;

export const FOREIGN_CURRENCIES = CURRENCY_CODES.filter(
  (code): code is ForeignCurrency => code !== "TRY",
);

/** 1 birim dövizin TL karşılığı. `base`: toplamların gösterildiği para birimi. */
export type FxRates = Partial<Record<ForeignCurrency, string | null>> & {
  base?: CurrencyCode;
};

export type CalcSubscription = {
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  categorySlug?: string;
};

export type MoneyTotal = {
  totalMinor: number;
  missingRate: boolean;
};

export type CategoryTotals = {
  totals: Record<string, number>;
  missingRate: boolean;
};

export const RATE_SCALE = BigInt(1_000_000);
const RATE_PATTERN = /^\d+(?:[.,]\d{1,6})?$/;

function assertMinorInteger(amountMinor: number): void {
  if (!Number.isInteger(amountMinor)) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }
}

export function roundRatio(numerator: bigint, denominator: bigint): number {
  if (denominator <= BigInt(0)) {
    throw new Error("Yuvarlama böleni geçersiz.");
  }

  const negative = numerator < BigInt(0);
  const absolute = negative ? -numerator : numerator;
  const rounded = (absolute + denominator / BigInt(2)) / denominator;
  const signed = negative ? -rounded : rounded;

  if (
    signed > BigInt(Number.MAX_SAFE_INTEGER) ||
    signed < BigInt(Number.MIN_SAFE_INTEGER)
  ) {
    throw new Error("Tutar izin verilen aralığın dışında.");
  }

  return Number(signed);
}

export function parseRateScaled(rate: string): bigint | null {
  const trimmed = rate.trim();
  if (!RATE_PATTERN.test(trimmed)) {
    return null;
  }

  const normalized = trimmed.replace(",", ".");
  const [wholePart, fractionPart = ""] = normalized.split(".");
  if (!wholePart) {
    return null;
  }

  const fraction = fractionPart.padEnd(6, "0");
  const scaled = BigInt(wholePart) * RATE_SCALE + BigInt(fraction);
  if (scaled <= BigInt(0)) {
    return null;
  }

  return scaled;
}

export function toMonthly(
  priceMinor: number,
  cycle: BillingCycleValue,
): number {
  assertMinorInteger(priceMinor);

  switch (cycle) {
    case "WEEKLY":
      return roundRatio(BigInt(priceMinor) * BigInt(52), BigInt(12));
    case "MONTHLY":
      return priceMinor;
    case "QUARTERLY":
      return roundRatio(BigInt(priceMinor), BigInt(3));
    case "YEARLY":
      return roundRatio(BigInt(priceMinor), BigInt(12));
  }
}

export function toYearly(priceMinor: number, cycle: BillingCycleValue): number {
  assertMinorInteger(priceMinor);

  switch (cycle) {
    case "WEEKLY":
      return roundRatio(BigInt(priceMinor) * BigInt(52), BigInt(1));
    case "MONTHLY":
      return roundRatio(BigInt(priceMinor) * BigInt(12), BigInt(1));
    case "QUARTERLY":
      return roundRatio(BigInt(priceMinor) * BigInt(4), BigInt(1));
    case "YEARLY":
      return priceMinor;
  }
}

function tryRateScaled(currency: CurrencyCode, rates: FxRates): bigint | null {
  if (currency === "TRY") {
    return RATE_SCALE;
  }

  const rate = rates[currency];
  return rate ? parseRateScaled(rate) : null;
}

/** Tutarı kullanıcının para birimine çevirir; TCMB kuru TL üzerindendir. */
export function toBase(
  amountMinor: number,
  currency: CurrencyCode,
  rates: FxRates,
): number | null {
  assertMinorInteger(amountMinor);

  const base = rates.base ?? "TRY";
  if (currency === base) {
    return amountMinor;
  }

  const from = tryRateScaled(currency, rates);
  const to = tryRateScaled(base, rates);
  if (from === null || to === null) {
    return null;
  }

  return roundRatio(BigInt(amountMinor) * from, to);
}

function sumConverted(amounts: Array<number | null>): MoneyTotal {
  let totalMinor = 0;
  let missingRate = false;

  for (const amount of amounts) {
    if (amount === null) {
      missingRate = true;
      continue;
    }
    totalMinor += amount;
    if (!Number.isSafeInteger(totalMinor)) {
      throw new Error("Tutar izin verilen aralığın dışında.");
    }
  }

  return { totalMinor, missingRate };
}

export function monthlyTotal(
  subs: CalcSubscription[],
  rates: FxRates,
): MoneyTotal {
  return sumConverted(
    subs.map((item) =>
      toBase(
        toMonthly(item.priceMinor, item.billingCycle),
        item.currency,
        rates,
      ),
    ),
  );
}

export function yearlyTotal(
  subs: CalcSubscription[],
  rates: FxRates,
): MoneyTotal {
  return sumConverted(
    subs.map((item) =>
      toBase(
        toYearly(item.priceMinor, item.billingCycle),
        item.currency,
        rates,
      ),
    ),
  );
}

export function byCategory(
  subs: CalcSubscription[],
  rates: FxRates,
): CategoryTotals {
  const totals: Record<string, number> = {};
  let missingRate = false;

  for (const item of subs) {
    const slug = item.categorySlug?.trim() || "diger";
    const converted = toBase(
      toMonthly(item.priceMinor, item.billingCycle),
      item.currency,
      rates,
    );

    if (converted === null) {
      missingRate = true;
      continue;
    }

    const next = (totals[slug] ?? 0) + converted;
    if (!Number.isSafeInteger(next)) {
      throw new Error("Tutar izin verilen aralığın dışında.");
    }
    totals[slug] = next;
  }

  return { totals, missingRate };
}
