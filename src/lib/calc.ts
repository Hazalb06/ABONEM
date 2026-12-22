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

export function addBillingCycle(
  date: Date,
  cycle: BillingCycleValue,
): Date {
  const local = localCalendarFromUtc(date);

  switch (cycle) {
    case "WEEKLY":
      return utcFromLocalCalendar(addWeeks(local, 1));
    case "MONTHLY":
      return utcFromLocalCalendar(addMonths(local, 1));
    case "QUARTERLY":
      return utcFromLocalCalendar(addMonths(local, 3));
    case "YEARLY":
      return utcFromLocalCalendar(addYears(local, 1));
  }
}

export function advanceRenewalToFuture(
  renewalDate: Date,
  cycle: BillingCycleValue,
  now: Date = new Date(),
): Date {
  const today = istanbulTodayUtc(now);
  let next = renewalDate;
  let steps = 0;

  while (next.getTime() < today.getTime() && steps < MAX_ADVANCE_STEPS) {
    next = addBillingCycle(next, cycle);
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
    );
  }

  const firstRenewal = addBillingCycle(options.startDate, options.cycle);
  return advanceRenewalToFuture(firstRenewal, options.cycle, now);
}
