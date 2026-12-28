import {
  addBillingCycle,
  istanbulTodayUtc,
  type BillingCycleValue,
} from "@/lib/calc";

export const AMOUNT_KINDS = ["FIXED", "VARIABLE"] as const;
export type AmountKindValue = (typeof AMOUNT_KINDS)[number];

export const INSTALLMENT_MIN = 1;
export const INSTALLMENT_MAX = 360;

export type MonthlyAmountRow = {
  monthKey: string;
  amountMinor: number;
};

export type InstallmentState = {
  installmentCount: number | null;
  installmentPaid: number;
};

export function monthKeyFromUtc(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function currentPaymentMonthKey(now: Date = new Date()): string {
  return monthKeyFromUtc(istanbulTodayUtc(now));
}

export function isAmountKind(value: string): value is AmountKindValue {
  return (AMOUNT_KINDS as readonly string[]).includes(value);
}

export function parseInstallmentCount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed)) {
    return null;
  }
  return parsed;
}

export function isValidInstallmentCount(value: number | null): boolean {
  if (value === null) {
    return true;
  }
  return (
    Number.isInteger(value) &&
    value >= INSTALLMENT_MIN &&
    value <= INSTALLMENT_MAX
  );
}

export function isInstallmentFinished(item: InstallmentState): boolean {
  if (item.installmentCount === null) {
    return false;
  }
  return item.installmentPaid >= item.installmentCount;
}

export function installmentProgressLabel(
  item: InstallmentState,
): string | null {
  if (item.installmentCount === null) {
    return null;
  }
  const current = Math.min(
    item.installmentCount,
    Math.max(1, item.installmentPaid + (isInstallmentFinished(item) ? 0 : 1)),
  );
  return `${current}/${item.installmentCount}`;
}

export function remainingInstallmentPayments(
  item: InstallmentState,
): number | null {
  if (item.installmentCount === null) {
    return null;
  }
  return Math.max(0, item.installmentCount - item.installmentPaid);
}

const MAX_INSTALLMENT_ADVANCE_STEPS = 2400;

export function installmentPaidAfterAdvance(options: {
  installmentCount: number | null;
  installmentPaid: number;
  previousRenewalDate: Date;
  nextRenewalDate: Date;
  billingCycle: BillingCycleValue;
  anchorDay: number;
}): number {
  if (options.installmentCount === null) {
    return options.installmentPaid;
  }
  if (
    options.nextRenewalDate.getTime() === options.previousRenewalDate.getTime()
  ) {
    return options.installmentPaid;
  }

  let cursor = options.previousRenewalDate;
  let steps = 0;
  while (
    cursor.getTime() < options.nextRenewalDate.getTime() &&
    steps < MAX_INSTALLMENT_ADVANCE_STEPS
  ) {
    cursor = addBillingCycle(cursor, options.billingCycle, options.anchorDay);
    steps += 1;
  }

  return Math.min(options.installmentCount, options.installmentPaid + steps);
}

export function countsTowardSpend(item: {
  status: string;
  installmentCount?: number | null;
  installmentPaid?: number;
}): boolean {
  if (item.status !== "ACTIVE") {
    return false;
  }
  return !isInstallmentFinished({
    installmentCount: item.installmentCount ?? null,
    installmentPaid: item.installmentPaid ?? 0,
  });
}

export function resolveMonthAmount(options: {
  amountKind: AmountKindValue;
  priceMinor: number;
  monthlyAmounts: MonthlyAmountRow[];
  monthKey: string;
}): { amountMinor: number; estimated: boolean } {
  if (options.amountKind !== "VARIABLE") {
    return { amountMinor: options.priceMinor, estimated: false };
  }

  const exact = options.monthlyAmounts.find(
    (row) => row.monthKey === options.monthKey,
  );
  if (exact) {
    return { amountMinor: exact.amountMinor, estimated: false };
  }

  const previous = [...options.monthlyAmounts]
    .filter((row) => row.monthKey < options.monthKey)
    .sort((left, right) => right.monthKey.localeCompare(left.monthKey))[0];

  if (previous) {
    return { amountMinor: previous.amountMinor, estimated: true };
  }

  return { amountMinor: options.priceMinor, estimated: true };
}

export function latestKnownAmount(
  priceMinor: number,
  monthlyAmounts: MonthlyAmountRow[],
): number {
  const latest = [...monthlyAmounts].sort((left, right) =>
    right.monthKey.localeCompare(left.monthKey),
  )[0];
  return latest?.amountMinor ?? priceMinor;
}

export function tracksUsage(item: { isMandatory?: boolean }): boolean {
  return item.isMandatory !== true;
}
