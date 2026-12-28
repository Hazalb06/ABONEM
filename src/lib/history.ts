import {
  addBillingCycle,
  byCategory,
  istanbulTodayUtc,
  monthlyTotal,
  renewalAnchorDay,
  toBase,
  toMonthly,
  type BillingCycleValue,
  type CalcSubscription,
  type CurrencyCode,
  type FxRates,
  type MoneyTotal,
} from "@/lib/calc";
import { categoryNameOf, categorySlugOf } from "@/lib/category-chart";
import {
  monthKeyFromUtc,
  remainingInstallmentPayments,
  resolveMonthAmount,
  type AmountKindValue,
  type MonthlyAmountRow,
} from "@/lib/payment";

export const HISTORY_MONTHS = 12;
export const PROJECTION_MONTHS = 12;
export const ANALYSIS_PERIODS = ["bu-ay", "son-3-ay", "bu-yil"] as const;

export type AnalysisPeriod = (typeof ANALYSIS_PERIODS)[number];
export type HistoryStatus = "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";

export type HistorySubscription = {
  id: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  startDate: Date;
  status: HistoryStatus;
  endedAt: Date | null;
  autoRenew?: boolean;
  trialEndsAt?: Date | null;
  categorySlug?: string;
  categoryName?: string;
  amountKind?: AmountKindValue;
  monthlyAmounts?: MonthlyAmountRow[];
  installmentFinished?: boolean;
  installmentCount?: number | null;
  installmentPaid?: number;
  nextRenewalDate?: Date;
};

export type PriceHistoryEntry = {
  subscriptionId: string;
  oldPriceMinor: number;
  newPriceMinor: number;
  changedAt: Date;
  /** Eski kayıtlarda yok; o zaman güncel döngü kullanılır. */
  oldBillingCycle?: BillingCycleValue | null;
  newBillingCycle?: BillingCycleValue | null;
};

export function shouldRecordPriceHistory(input: {
  currencyChanged: boolean;
  priceChanged: boolean;
  cycleChanged: boolean;
}): boolean {
  if (input.cycleChanged) {
    return true;
  }
  return !input.currencyChanged && input.priceChanged;
}

export type MonthSpend = {
  key: string;
  label: string;
  year: number;
  month: number;
  totalMinor: number;
  missingRate: boolean;
};

export type CategorySpendRow = {
  slug: string;
  name: string;
  amountMinor: number;
  percent: number;
};

const MONTH_SHORT = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
] as const;

const MAX_BILLING_STEPS = 2400;

export function isAnalysisPeriod(
  value: string | undefined,
): value is AnalysisPeriod {
  return Boolean(
    value && (ANALYSIS_PERIODS as readonly string[]).includes(value),
  );
}

export function isSpendingStatus(status: HistoryStatus): boolean {
  return status === "ACTIVE" || status === "TRIAL";
}

function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function monthStartUtc(year: number, monthIndex: number): Date {
  return new Date(Date.UTC(year, monthIndex, 1));
}

function monthEndUtc(year: number, monthIndex: number): Date {
  return new Date(Date.UTC(year, monthIndex + 1, 0));
}

function addUtcMonths(date: Date, delta: number): Date {
  return monthStartUtc(date.getUTCFullYear(), date.getUTCMonth() + delta);
}

function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function monthLabel(year: number, monthIndex: number): string {
  const short = MONTH_SHORT[monthIndex] ?? "";
  return `${short} ${String(year).slice(2)}`;
}

function clampMonths(months: number): number {
  if (!Number.isInteger(months) || months < 1) {
    return 1;
  }
  return Math.min(HISTORY_MONTHS, months);
}

function addMinor(total: number, amount: number): number {
  const next = total + amount;
  if (!Number.isSafeInteger(next)) {
    throw new Error("Tutar izin verilen aralığın dışında.");
  }
  return next;
}

export function priceAtDate(
  subscription: HistorySubscription,
  priceHistory: PriceHistoryEntry[],
  date: Date,
): number {
  if (subscription.amountKind === "VARIABLE") {
    return resolveMonthAmount({
      amountKind: "VARIABLE",
      priceMinor: subscription.priceMinor,
      monthlyAmounts: subscription.monthlyAmounts ?? [],
      monthKey: monthKeyFromUtc(date),
    }).amountMinor;
  }

  const rows = priceHistory
    .filter((entry) => entry.subscriptionId === subscription.id)
    .sort(
      (left, right) => left.changedAt.getTime() - right.changedAt.getTime(),
    );

  let price = rows[0]?.oldPriceMinor ?? subscription.priceMinor;
  for (const row of rows) {
    if (row.changedAt.getTime() <= date.getTime()) {
      price = row.newPriceMinor;
    } else {
      break;
    }
  }
  return price;
}

export function cycleAtDate(
  subscription: HistorySubscription,
  priceHistory: PriceHistoryEntry[],
  date: Date,
): BillingCycleValue {
  const rows = priceHistory
    .filter((entry) => entry.subscriptionId === subscription.id)
    .sort(
      (left, right) => left.changedAt.getTime() - right.changedAt.getTime(),
    );

  let cycle = rows[0]?.oldBillingCycle ?? subscription.billingCycle;
  for (const row of rows) {
    if (row.changedAt.getTime() <= date.getTime()) {
      cycle = row.newBillingCycle ?? cycle;
    } else {
      break;
    }
  }
  return cycle;
}

function lastInstallmentBillingDate(
  subscription: HistorySubscription,
): Date | null {
  if (
    subscription.installmentCount == null ||
    !Number.isInteger(subscription.installmentCount)
  ) {
    return null;
  }

  const remaining =
    remainingInstallmentPayments({
      installmentCount: subscription.installmentCount,
      installmentPaid: subscription.installmentPaid ?? 0,
    }) ?? 0;
  const cycle = subscription.billingCycle;
  const anchor = subscription.nextRenewalDate
    ? renewalAnchorDay(subscription.startDate, subscription.nextRenewalDate)
    : subscription.startDate.getUTCDate();

  if (remaining <= 0) {
    const next = subscription.nextRenewalDate;
    if (next) {
      let cursor = subscription.startDate;
      let previous = cursor;
      let steps = 0;
      while (utcDay(cursor) < utcDay(next) && steps < MAX_BILLING_STEPS) {
        previous = cursor;
        cursor = addBillingCycle(cursor, cycle, anchor);
        steps += 1;
      }
      return previous;
    }

    let last = subscription.startDate;
    for (let index = 1; index < subscription.installmentCount; index += 1) {
      last = addBillingCycle(last, cycle, anchor);
    }
    return last;
  }

  let last = subscription.nextRenewalDate ?? subscription.startDate;
  for (let index = 1; index < remaining; index += 1) {
    last = addBillingCycle(last, cycle, anchor);
  }
  return last;
}

function isActiveOn(subscription: HistorySubscription, date: Date): boolean {
  if (utcDay(date) < utcDay(subscription.startDate)) {
    return false;
  }
  if (
    subscription.trialEndsAt &&
    utcDay(date) < utcDay(subscription.trialEndsAt)
  ) {
    return false;
  }
  if (subscription.endedAt && utcDay(date) > utcDay(subscription.endedAt)) {
    return false;
  }
  const lastInstallment = lastInstallmentBillingDate(subscription);
  if (lastInstallment && utcDay(date) > utcDay(lastInstallment)) {
    return false;
  }
  if (subscription.installmentFinished && lastInstallment === null) {
    return false;
  }
  return true;
}

function billingDatesInMonth(
  subscription: HistorySubscription,
  priceHistory: PriceHistoryEntry[],
  year: number,
  monthIndex: number,
): Date[] {
  const start = monthStartUtc(year, monthIndex);
  const end = monthEndUtc(year, monthIndex);
  const dates: Date[] = [];
  let cursor = subscription.startDate;
  let steps = 0;

  while (utcDay(cursor) <= utcDay(end) && steps < MAX_BILLING_STEPS) {
    if (utcDay(cursor) >= utcDay(start) && isActiveOn(subscription, cursor)) {
      dates.push(cursor);
    }
    cursor = addBillingCycle(
      cursor,
      cycleAtDate(subscription, priceHistory, cursor),
      subscription.startDate.getUTCDate(),
    );
    steps += 1;
  }

  return dates;
}

function convertSpend(
  amountMinor: number,
  currency: CurrencyCode,
  rates: FxRates,
): number | null {
  return toBase(amountMinor, currency, rates);
}

function spendForMonth(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  year: number,
  monthIndex: number,
  rates: FxRates,
  priceMode: "history" | "current",
): MoneyTotal {
  let totalMinor = 0;
  let missingRate = false;

  for (const subscription of subs) {
    const dates = billingDatesInMonth(
      subscription,
      priceHistory,
      year,
      monthIndex,
    );
    for (const date of dates) {
      if (
        priceMode === "current" &&
        (!isSpendingStatus(subscription.status) ||
          subscription.autoRenew === false)
      ) {
        continue;
      }
      const price =
        priceMode === "current"
          ? subscription.priceMinor
          : priceAtDate(subscription, priceHistory, date);
      const converted = convertSpend(price, subscription.currency, rates);
      if (converted === null) {
        missingRate = true;
        continue;
      }
      totalMinor = addMinor(totalMinor, converted);
    }
  }

  return { totalMinor, missingRate };
}

function buildMonthSeries(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  months: number,
  rates: FxRates,
  now: Date,
  direction: "past" | "future",
): MonthSpend[] {
  const today = istanbulTodayUtc(now);
  const current = monthStartUtc(today.getUTCFullYear(), today.getUTCMonth());
  const count = clampMonths(months);
  const series: MonthSpend[] = [];

  for (let index = 0; index < count; index += 1) {
    const offset = direction === "past" ? index - (count - 1) : index + 1;
    const monthDate = addUtcMonths(current, offset);
    const year = monthDate.getUTCFullYear();
    const monthIndex = monthDate.getUTCMonth();
    const spend = spendForMonth(
      subs,
      priceHistory,
      year,
      monthIndex,
      rates,
      direction === "future" ? "current" : "history",
    );

    series.push({
      key: monthKey(year, monthIndex + 1),
      label: monthLabel(year, monthIndex),
      year,
      month: monthIndex + 1,
      totalMinor: spend.totalMinor,
      missingRate: spend.missingRate,
    });
  }

  return series;
}

export function monthlySpendHistory(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  months: number,
  rates: FxRates,
  now: Date = new Date(),
): MonthSpend[] {
  return buildMonthSeries(subs, priceHistory, months, rates, now, "past");
}

export function monthlySpendProjection(
  subs: HistorySubscription[],
  months: number,
  rates: FxRates,
  now: Date = new Date(),
): MonthSpend[] {
  return buildMonthSeries(subs, [], months, rates, now, "future");
}

export function monthSpendChange(history: MonthSpend[]): {
  thisMonthMinor: number;
  lastMonthMinor: number;
  deltaMinor: number;
  missingRate: boolean;
} | null {
  if (history.length < 2) {
    return null;
  }

  const thisMonth = history[history.length - 1];
  const lastMonth = history[history.length - 2];
  if (!thisMonth || !lastMonth) {
    return null;
  }

  return {
    thisMonthMinor: thisMonth.totalMinor,
    lastMonthMinor: lastMonth.totalMinor,
    deltaMinor: thisMonth.totalMinor - lastMonth.totalMinor,
    missingRate: thisMonth.missingRate || lastMonth.missingRate,
  };
}

export function hasPastSpendHistory(
  subs: HistorySubscription[],
  now: Date = new Date(),
): boolean {
  const today = istanbulTodayUtc(now);
  const currentStart = monthStartUtc(
    today.getUTCFullYear(),
    today.getUTCMonth(),
  );
  return subs.some((item) => utcDay(item.startDate) < utcDay(currentStart));
}

function spendingCalcItems(subs: HistorySubscription[]): CalcSubscription[] {
  // Panel toplamıyla aynı kural: ücretsiz deneme harcama sayılmaz.
  return subs
    .filter(
      (item) => item.status === "ACTIVE" && item.installmentFinished !== true,
    )
    .map((item) => ({
      priceMinor: item.priceMinor,
      currency: item.currency,
      billingCycle: item.billingCycle,
      categorySlug: categorySlugOf(item.categorySlug),
    }));
}

export function currentMonthlyCategorySpend(
  subs: HistorySubscription[],
  rates: FxRates,
): { rows: CategorySpendRow[]; total: MoneyTotal } {
  const items = spendingCalcItems(subs);
  const total = monthlyTotal(items, rates);
  const grouped = byCategory(items, rates);
  return {
    rows: toCategoryRows(grouped.totals, subs, total.totalMinor),
    total,
  };
}

function billedCategoryTotals(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  from: Date,
  to: Date,
  rates: FxRates,
): {
  totals: Record<string, number>;
  missingRate: boolean;
  totalMinor: number;
} {
  const totals: Record<string, number> = {};
  let missingRate = false;
  let totalMinor = 0;

  let cursor = monthStartUtc(from.getUTCFullYear(), from.getUTCMonth());
  const last = monthStartUtc(to.getUTCFullYear(), to.getUTCMonth());
  let guard = 0;

  while (utcDay(cursor) <= utcDay(last) && guard < HISTORY_MONTHS) {
    const year = cursor.getUTCFullYear();
    const monthIndex = cursor.getUTCMonth();

    for (const subscription of subs) {
      const slug = categorySlugOf(subscription.categorySlug);
      const dates = billingDatesInMonth(
        subscription,
        priceHistory,
        year,
        monthIndex,
      );
      for (const date of dates) {
        if (utcDay(date) < utcDay(from) || utcDay(date) > utcDay(to)) {
          continue;
        }
        const price = priceAtDate(subscription, priceHistory, date);
        const converted = convertSpend(price, subscription.currency, rates);
        if (converted === null) {
          missingRate = true;
          continue;
        }
        totals[slug] = addMinor(totals[slug] ?? 0, converted);
        totalMinor = addMinor(totalMinor, converted);
      }
    }

    cursor = addUtcMonths(cursor, 1);
    guard += 1;
  }

  return { totals, missingRate, totalMinor };
}

function toCategoryRows(
  totals: Record<string, number>,
  subs: HistorySubscription[],
  totalMinor: number,
): CategorySpendRow[] {
  const names = new Map<string, string>();
  for (const item of subs) {
    const slug = categorySlugOf(item.categorySlug);
    if (!names.has(slug)) {
      names.set(slug, categoryNameOf(slug, item.categoryName));
    }
  }

  const rows = Object.entries(totals)
    .filter(([, amount]) => amount > 0)
    .map(([slug, amountMinor]) => ({
      slug,
      name: names.get(slug) ?? categoryNameOf(slug),
      amountMinor,
      percent: 0,
    }))
    .sort((left, right) => {
      if (right.amountMinor !== left.amountMinor) {
        return right.amountMinor - left.amountMinor;
      }
      return left.name.localeCompare(right.name, "tr");
    });

  if (totalMinor <= 0 || rows.length === 0) {
    return rows;
  }

  let assigned = 0;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (!row) {
      continue;
    }
    if (index === rows.length - 1) {
      row.percent = Math.max(0, 100 - assigned);
    } else {
      row.percent = Math.round((row.amountMinor / totalMinor) * 100);
      assigned += row.percent;
    }
  }

  return rows;
}

export function periodCategorySpend(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  period: AnalysisPeriod,
  rates: FxRates,
  now: Date = new Date(),
): { rows: CategorySpendRow[]; total: MoneyTotal } {
  if (period === "bu-ay") {
    return currentMonthlyCategorySpend(subs, rates);
  }

  const today = istanbulTodayUtc(now);
  const from =
    period === "son-3-ay"
      ? addUtcMonths(
          monthStartUtc(today.getUTCFullYear(), today.getUTCMonth()),
          -2,
        )
      : monthStartUtc(today.getUTCFullYear(), 0);

  const billed = billedCategoryTotals(subs, priceHistory, from, today, rates);

  return {
    rows: toCategoryRows(billed.totals, subs, billed.totalMinor),
    total: { totalMinor: billed.totalMinor, missingRate: billed.missingRate },
  };
}

export function historyMissingRate(series: MonthSpend[]): boolean {
  return series.some((item) => item.missingRate);
}

export function parseMonthKey(
  value: string,
): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isInteger(year) || month < 1 || month > 12) {
    return null;
  }
  return { year, month };
}

export function monthKeyOf(year: number, month: number): string {
  return monthKey(year, month);
}

export function currentMonthKey(now: Date = new Date()): string {
  const today = istanbulTodayUtc(now);
  return monthKey(today.getUTCFullYear(), today.getUTCMonth() + 1);
}

export function previousMonthKey(key: string): string | null {
  const parsed = parseMonthKey(key);
  if (!parsed) {
    return null;
  }
  const date = addUtcMonths(monthStartUtc(parsed.year, parsed.month - 1), -1);
  return monthKey(date.getUTCFullYear(), date.getUTCMonth() + 1);
}

function snapshotDateForMonth(
  year: number,
  month: number,
  now: Date,
): Date {
  const today = istanbulTodayUtc(now);
  if (year === today.getUTCFullYear() && month === today.getUTCMonth() + 1) {
    return today;
  }
  return monthEndUtc(year, month - 1);
}

function equivalentActiveOn(
  subscription: HistorySubscription,
  date: Date,
): boolean {
  if (subscription.status === "TRIAL") {
    return false;
  }
  return isActiveOn(subscription, date);
}

/**
 * Aylık eşdeğer harcama: yıllık ödeme 12'ye bölünür.
 * Ay sonu (bu ay ise bugün) aktif olan ücretli abonelikler sayılır.
 */
export function monthlyEquivalentSpend(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  year: number,
  month: number,
  rates: FxRates,
  now: Date = new Date(),
): MoneyTotal {
  const snapshot = snapshotDateForMonth(year, month, now);
  let totalMinor = 0;
  let missingRate = false;

  for (const subscription of subs) {
    if (!equivalentActiveOn(subscription, snapshot)) {
      continue;
    }
    // Gün içinde yapılan fiyat değişikliği de o güne sayılır.
    const endOfDay = new Date(snapshot.getTime() + 86_400_000 - 1);
    const price = priceAtDate(subscription, priceHistory, endOfDay);
    const cycle = cycleAtDate(subscription, priceHistory, endOfDay);
    const converted = convertSpend(
      toMonthly(price, cycle),
      subscription.currency,
      rates,
    );
    if (converted === null) {
      missingRate = true;
      continue;
    }
    totalMinor = addMinor(totalMinor, converted);
  }

  return { totalMinor, missingRate };
}

export function monthlyEquivalentSeries(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  months: number,
  rates: FxRates,
  now: Date = new Date(),
): MonthSpend[] {
  const today = istanbulTodayUtc(now);
  const current = monthStartUtc(today.getUTCFullYear(), today.getUTCMonth());
  const count = clampMonths(months);
  const series: MonthSpend[] = [];

  for (let index = 0; index < count; index += 1) {
    const monthDate = addUtcMonths(current, index - (count - 1));
    const year = monthDate.getUTCFullYear();
    const month = monthDate.getUTCMonth() + 1;
    const spend = monthlyEquivalentSpend(
      subs,
      priceHistory,
      year,
      month,
      rates,
      now,
    );
    series.push({
      key: monthKey(year, month),
      label: monthLabel(year, month - 1),
      year,
      month,
      totalMinor: spend.totalMinor,
      missingRate: spend.missingRate,
    });
  }

  return series;
}

export function billedSpendInRange(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  from: Date,
  to: Date,
  rates: FxRates,
): MoneyTotal {
  const billed = billedCategoryTotals(subs, priceHistory, from, to, rates);
  return { totalMinor: billed.totalMinor, missingRate: billed.missingRate };
}

export function billedSpendBySubscription(
  subs: HistorySubscription[],
  priceHistory: PriceHistoryEntry[],
  from: Date,
  to: Date,
  rates: FxRates,
): Array<{ id: string; totalMinor: number; missingRate: boolean }> {
  return subs.map((subscription) => {
    const billed = billedCategoryTotals(
      [subscription],
      priceHistory,
      from,
      to,
      rates,
    );
    return {
      id: subscription.id,
      totalMinor: billed.totalMinor,
      missingRate: billed.missingRate,
    };
  });
}

export function yearDateRange(
  year: number,
  now: Date = new Date(),
): { from: Date; to: Date } {
  const today = istanbulTodayUtc(now);
  const from = monthStartUtc(year, 0);
  const yearEnd = monthEndUtc(year, 11);
  const to =
    year === today.getUTCFullYear() && utcDay(today) < utcDay(yearEnd)
      ? today
      : yearEnd;
  return { from, to };
}

export function monthHasSpendData(
  subs: HistorySubscription[],
  year: number,
  month: number,
  now: Date = new Date(),
): boolean {
  const snapshot = snapshotDateForMonth(year, month, now);
  return subs.some((item) => equivalentActiveOn(item, snapshot));
}
