import {
  addBillingCycle,
  istanbulTodayUtc,
  renewalAnchorDay,
  toIsoDateUtc,
  toBase,
  type BillingCycleValue,
  type CurrencyCode,
  type FxRates,
} from "@/lib/calc";
import {
  addUtcDays,
  isFeb29,
  utcDay,
  yearlyOccurrenceInYear,
} from "@/lib/reminders";
import { remainingInstallmentPayments } from "@/lib/payment";

export type CalendarSubscription = {
  id: string;
  name: string;
  brandColor: string | null;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  startDate: Date;
  nextRenewalDate: Date;
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
  autoRenew?: boolean;
  installmentCount?: number | null;
  installmentPaid?: number;
};

export type CalendarPayment = {
  subscriptionId: string;
  name: string;
  brandColor: string | null;
  priceMinor: number;
  currency: CurrencyCode;
  baseMinor: number | null;
  date: Date;
  dateIso: string;
};

export type CalendarDay = {
  dateIso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  payments: CalendarPayment[];
  totalBaseMinor: number;
  missingRate: boolean;
  heat: 0 | 1 | 2 | 3 | 4;
};

const MAX_STEPS = 2400;

function isSpending(status: CalendarSubscription["status"]): boolean {
  return status === "ACTIVE" || status === "TRIAL";
}

export function monthStartUtc(year: number, monthIndex: number): Date {
  return new Date(Date.UTC(year, monthIndex, 1));
}

export function parseMonthParam(
  value: string | undefined,
  now: Date = new Date(),
): { year: number; monthIndex: number } {
  const today = istanbulTodayUtc(now);
  if (value && /^\d{4}-\d{2}$/.test(value)) {
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(5, 7));
    if (month >= 1 && month <= 12) {
      return { year, monthIndex: month - 1 };
    }
  }

  return { year: today.getUTCFullYear(), monthIndex: today.getUTCMonth() };
}

export function shiftMonth(
  year: number,
  monthIndex: number,
  delta: number,
): { year: number; monthIndex: number } {
  const date = new Date(Date.UTC(year, monthIndex + delta, 1));
  return { year: date.getUTCFullYear(), monthIndex: date.getUTCMonth() };
}

export function monthParam(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

function paymentsForSubscription(
  item: CalendarSubscription,
  rangeStart: Date,
  rangeEnd: Date,
  rates: FxRates,
): CalendarPayment[] {
  if (!isSpending(item.status) || item.autoRenew === false) {
    return [];
  }

  const remaining = remainingInstallmentPayments({
    installmentCount: item.installmentCount ?? null,
    installmentPaid: item.installmentPaid ?? 0,
  });
  if (remaining === 0) {
    return [];
  }

  const payments: CalendarPayment[] = [];
  const baseMinor = toBase(item.priceMinor, item.currency, rates);

  const push = (date: Date) => {
    payments.push({
      subscriptionId: item.id,
      name: item.name,
      brandColor: item.brandColor,
      priceMinor: item.priceMinor,
      currency: item.currency,
      baseMinor,
      date,
      dateIso: toIsoDateUtc(date),
    });
  };

  if (item.billingCycle === "YEARLY" && isFeb29(item.startDate)) {
    for (
      let year = rangeStart.getUTCFullYear();
      year <= rangeEnd.getUTCFullYear();
      year += 1
    ) {
      const occurrence = yearlyOccurrenceInYear(item.startDate, year);
      if (
        occurrence.getTime() >= rangeStart.getTime() &&
        occurrence.getTime() <= rangeEnd.getTime()
      ) {
        push(occurrence);
      }
    }
    return payments;
  }

  const anchorDay = renewalAnchorDay(item.startDate, item.nextRenewalDate);
  let next = utcDay(item.nextRenewalDate);
  let steps = 0;

  while (next.getTime() < rangeStart.getTime() && steps < MAX_STEPS) {
    next = addBillingCycle(next, item.billingCycle, anchorDay);
    steps += 1;
  }

  while (next.getTime() <= rangeEnd.getTime() && steps < MAX_STEPS) {
    if (remaining !== null && payments.length >= remaining) {
      break;
    }
    if (next.getTime() >= rangeStart.getTime()) {
      push(next);
    }
    next = addBillingCycle(next, item.billingCycle, anchorDay);
    steps += 1;
  }

  return payments;
}

export function paymentsInRange(
  items: CalendarSubscription[],
  rangeStart: Date,
  rangeEnd: Date,
  rates: FxRates,
): CalendarPayment[] {
  return items
    .flatMap((item) =>
      paymentsForSubscription(item, rangeStart, rangeEnd, rates),
    )
    .sort((left, right) => {
      const byDate = left.date.getTime() - right.date.getTime();
      if (byDate !== 0) {
        return byDate;
      }
      return left.name.localeCompare(right.name, "tr");
    });
}

function heatLevel(total: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (total <= 0 || max <= 0) {
    return 0;
  }
  const ratio = total / max;
  if (ratio > 0.75) {
    return 4;
  }
  if (ratio > 0.5) {
    return 3;
  }
  if (ratio > 0.25) {
    return 2;
  }
  return 1;
}

export function buildMonthGrid(options: {
  year: number;
  monthIndex: number;
  items: CalendarSubscription[];
  rates: FxRates;
  now?: Date;
}): CalendarDay[] {
  const monthStart = monthStartUtc(options.year, options.monthIndex);
  const monthEnd = new Date(Date.UTC(options.year, options.monthIndex + 1, 0));
  const weekday = (monthStart.getUTCDay() + 6) % 7;
  const gridStart = addUtcDays(monthStart, -weekday);
  const gridEnd = addUtcDays(gridStart, 41);
  const todayIso = toIsoDateUtc(istanbulTodayUtc(options.now));
  const payments = paymentsInRange(
    options.items,
    monthStart,
    monthEnd,
    options.rates,
  );

  const byDay = new Map<string, CalendarPayment[]>();
  for (const payment of payments) {
    const list = byDay.get(payment.dateIso) ?? [];
    list.push(payment);
    byDay.set(payment.dateIso, list);
  }

  let maxTotal = 0;
  const totals = new Map<string, { total: number; missing: boolean }>();
  for (const [iso, list] of byDay) {
    let total = 0;
    let missing = false;
    for (const payment of list) {
      if (payment.baseMinor === null) {
        missing = true;
        continue;
      }
      total += payment.baseMinor;
    }
    totals.set(iso, { total, missing });
    if (total > maxTotal) {
      maxTotal = total;
    }
  }

  const days: CalendarDay[] = [];
  for (let cursor = gridStart; cursor.getTime() <= gridEnd.getTime();) {
    const dateIso = toIsoDateUtc(cursor);
    const inMonth =
      cursor.getUTCMonth() === options.monthIndex &&
      cursor.getUTCFullYear() === options.year;
    const dayPayments = inMonth ? (byDay.get(dateIso) ?? []) : [];
    const dayTotal = inMonth
      ? (totals.get(dateIso) ?? { total: 0, missing: false })
      : { total: 0, missing: false };

    days.push({
      dateIso,
      day: cursor.getUTCDate(),
      inMonth,
      isToday: dateIso === todayIso,
      payments: dayPayments,
      totalBaseMinor: dayTotal.total,
      missingRate: dayTotal.missing,
      heat: inMonth ? heatLevel(dayTotal.total, maxTotal) : 0,
    });

    cursor = addUtcDays(cursor, 1);
  }

  return days;
}

/** Her aboneliğin yalnızca sıradaki ödemesi; sonraki aylar takvimde görünür. */
export function listUpcomingPayments(
  items: CalendarSubscription[],
  rates: FxRates,
  now: Date = new Date(),
  days: number = 60,
): CalendarPayment[] {
  const today = istanbulTodayUtc(now);
  const seen = new Set<string>();
  return paymentsInRange(items, today, addUtcDays(today, days), rates).filter(
    (payment) => {
      if (seen.has(payment.subscriptionId)) {
        return false;
      }
      seen.add(payment.subscriptionId);
      return true;
    },
  );
}

export const WEEKDAY_LABELS = [
  "Pt",
  "Sa",
  "Ça",
  "Pe",
  "Cu",
  "Ct",
  "Pz",
] as const;

export const MONTH_LABELS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
] as const;
