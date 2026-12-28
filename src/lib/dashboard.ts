import {
  addBillingCycle,
  advanceRenewalToFuture,
  istanbulTodayUtc,
  monthlyTotal,
  renewalAnchorDay,
  toMonthly,
  toBase,
  yearlyTotal,
  type CalcSubscription,
  type FxRates,
  type MoneyTotal,
} from "@/lib/calc";

export const UPCOMING_DAYS = 7;
export const TRIAL_ATTENTION_DAYS = 3;
export const UNUSED_DAYS = 30;
export const TOP_EXPENSIVE_LIMIT = 5;

export type DashboardStatus = "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";

export type DashboardCalcItem = CalcSubscription & {
  id: string;
  status: DashboardStatus;
  nextRenewalDate: Date;
  trialEndsAt: Date | null;
  lastUsedAt: Date | null;
  startDate?: Date;
  autoRenew?: boolean;
  installmentFinished?: boolean;
  isMandatory?: boolean;
  frequency?:
    "DAILY" | "WEEKLY_FEW" | "MONTHLY_FEW" | "RARELY" | "NEVER" | null;
};

const DAY_MS = 86_400_000;
const MAX_REMAINING_STEPS = 62;

export function isSpendingStatus(status: DashboardStatus): boolean {
  return status === "ACTIVE" || status === "TRIAL";
}

export function spendingItems<
  T extends { status: DashboardStatus; installmentFinished?: boolean },
>(items: T[]): T[] {
  return items.filter(
    (item) => isSpendingStatus(item.status) && item.installmentFinished !== true,
  );
}

function anchorDayOf(item: DashboardCalcItem): number {
  return item.startDate
    ? renewalAnchorDay(item.startDate, item.nextRenewalDate)
    : item.nextRenewalDate.getUTCDate();
}

function renewingItems<T extends DashboardCalcItem>(items: T[]): T[] {
  return spendingItems(items).filter(
    (item) => item.autoRenew !== false && item.installmentFinished !== true,
  );
}

function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function endOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
}

export function daysUntil(date: Date, now: Date = new Date()): number {
  const today = istanbulTodayUtc(now);
  return Math.round((utcDay(date) - utcDay(today)) / DAY_MS);
}

/** Ücretsiz denemede henüz ödeme yok; harcama toplamına girmez. */
export function paidItems<
  T extends { status: DashboardStatus; installmentFinished?: boolean },
>(items: T[]): T[] {
  return items.filter(
    (item) => item.status === "ACTIVE" && item.installmentFinished !== true,
  );
}

function addConverted(
  total: MoneyTotal,
  amountMinor: number | null,
): MoneyTotal {
  if (amountMinor === null) {
    return { totalMinor: total.totalMinor, missingRate: true };
  }

  const next = total.totalMinor + amountMinor;
  if (!Number.isSafeInteger(next)) {
    throw new Error("Tutar izin verilen aralığın dışında.");
  }

  return { totalMinor: next, missingRate: total.missingRate };
}

export function dashboardMonthlyTotal(
  items: DashboardCalcItem[],
  rates: FxRates,
): MoneyTotal {
  return monthlyTotal(paidItems(items), rates);
}

export function dashboardYearlyTotal(
  items: DashboardCalcItem[],
  rates: FxRates,
): MoneyTotal {
  return yearlyTotal(paidItems(items), rates);
}

/** Denemeler ücretli aboneliğe dönerse aylık toplama eklenecek tutar. */
export function trialMonthlyTotal(
  items: DashboardCalcItem[],
  rates: FxRates,
): MoneyTotal & { count: number } {
  const trials = renewingItems(items).filter((item) => item.status === "TRIAL");
  return { ...monthlyTotal(trials, rates), count: trials.length };
}

export function remainingThisMonth(
  items: DashboardCalcItem[],
  rates: FxRates,
  now: Date = new Date(),
): MoneyTotal {
  const today = istanbulTodayUtc(now);
  const monthEnd = endOfUtcMonth(today);
  let total: MoneyTotal = { totalMinor: 0, missingRate: false };

  for (const item of renewingItems(items)) {
    let next = advanceRenewalToFuture(
      item.nextRenewalDate,
      item.billingCycle,
      now,
      anchorDayOf(item),
    );
    let steps = 0;

    while (
      next.getTime() >= today.getTime() &&
      next.getTime() <= monthEnd.getTime() &&
      steps < MAX_REMAINING_STEPS
    ) {
      total = addConverted(
        total,
        toBase(item.priceMinor, item.currency, rates),
      );
      next = addBillingCycle(next, item.billingCycle, anchorDayOf(item));
      steps += 1;
    }
  }

  return total;
}

export type UpcomingPayment<T extends DashboardCalcItem> = T & {
  dueDate: Date;
  daysUntil: number;
};

export function upcomingPayments<T extends DashboardCalcItem>(
  items: T[],
  now: Date = new Date(),
  withinDays: number = UPCOMING_DAYS,
): UpcomingPayment<T>[] {
  const result: UpcomingPayment<T>[] = [];

  for (const item of renewingItems(items)) {
    const dueDate = advanceRenewalToFuture(
      item.nextRenewalDate,
      item.billingCycle,
      now,
      anchorDayOf(item),
    );
    const days = daysUntil(dueDate, now);
    if (days >= 0 && days <= withinDays) {
      result.push({ ...item, dueDate, daysUntil: days });
    }
  }

  return result.sort((left, right) => {
    const byDate = left.dueDate.getTime() - right.dueDate.getTime();
    if (byDate !== 0) {
      return byDate;
    }
    return left.id.localeCompare(right.id);
  });
}

export function endingTrials<T extends DashboardCalcItem>(
  items: T[],
  now: Date = new Date(),
  withinDays: number = TRIAL_ATTENTION_DAYS,
): T[] {
  return items
    .filter((item) => {
      if (item.status !== "TRIAL" || !item.trialEndsAt) {
        return false;
      }
      const days = daysUntil(item.trialEndsAt, now);
      return days >= 0 && days <= withinDays;
    })
    .sort((left, right) => {
      const leftTime = left.trialEndsAt?.getTime() ?? 0;
      const rightTime = right.trialEndsAt?.getTime() ?? 0;
      return leftTime - rightTime;
    });
}

export function unusedSubscriptions<T extends DashboardCalcItem>(
  items: T[],
  now: Date = new Date(),
  unusedDays: number = UNUSED_DAYS,
): T[] {
  return spendingItems(items).filter((item) => {
    if (item.isMandatory) {
      return false;
    }
    if (item.lastUsedAt) {
      return daysUntil(item.lastUsedAt, now) <= -unusedDays;
    }
    return item.frequency === "NEVER";
  });
}

export type RankedExpense<T extends DashboardCalcItem> = T & {
  monthlyBaseMinor: number | null;
};

export function dueResumeItems<
  T extends { status: DashboardStatus; resumeDate?: Date | null },
>(items: T[], now: Date = new Date()): T[] {
  const today = istanbulTodayUtc(now).getTime();
  return items.filter(
    (item) =>
      item.status === "PAUSED" &&
      item.resumeDate != null &&
      item.resumeDate.getTime() <= today,
  );
}

export function topExpensive<T extends DashboardCalcItem>(
  items: T[],
  rates: FxRates,
  limit: number = TOP_EXPENSIVE_LIMIT,
): RankedExpense<T>[] {
  return paidItems(items)
    .map((item) => ({
      ...item,
      monthlyBaseMinor: toBase(
        toMonthly(item.priceMinor, item.billingCycle),
        item.currency,
        rates,
      ),
    }))
    .sort((left, right) => {
      const leftValue = left.monthlyBaseMinor ?? -1;
      const rightValue = right.monthlyBaseMinor ?? -1;
      if (rightValue !== leftValue) {
        return rightValue - leftValue;
      }
      return left.id.localeCompare(right.id);
    })
    .slice(0, limit);
}

export type BudgetLevel = "off" | "ok" | "warning" | "danger";

export function isBudgetActive(
  budgetMinor: number | null | undefined,
): budgetMinor is number {
  return (
    typeof budgetMinor === "number" &&
    Number.isInteger(budgetMinor) &&
    budgetMinor > 0
  );
}

export function budgetProgress(
  spentMinor: number,
  budgetMinor: number,
): { ratio: number; percent: number; barPercent: number } {
  if (!Number.isInteger(spentMinor) || !Number.isInteger(budgetMinor)) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }

  if (budgetMinor <= 0) {
    return { ratio: 0, percent: 0, barPercent: 0 };
  }

  const ratio = spentMinor / budgetMinor;
  const percent = Math.round(ratio * 100);
  const barPercent = Math.min(100, Math.max(0, Math.round(ratio * 100)));
  return { ratio, percent, barPercent };
}

/** %80 warning, %100 danger. Bütçe yoksa veya 0 ise kapalı. */
export function budgetLevel(
  spentMinor: number,
  budgetMinor: number | null | undefined,
): BudgetLevel {
  if (!isBudgetActive(budgetMinor)) {
    return "off";
  }

  const { ratio } = budgetProgress(spentMinor, budgetMinor);
  if (ratio >= 1) {
    return "danger";
  }
  if (ratio >= 0.8) {
    return "warning";
  }
  return "ok";
}

export function budgetOverageMinor(
  spentMinor: number,
  budgetMinor: number | null | undefined,
): number {
  if (!isBudgetActive(budgetMinor)) {
    return 0;
  }
  return Math.max(0, spentMinor - budgetMinor);
}
