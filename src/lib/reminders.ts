import {
  addBillingCycle,
  istanbulTodayUtc,
  renewalAnchorDay,
  toIsoDateUtc,
  type BillingCycleValue,
} from "@/lib/calc";
import { formatMoney, formatRelative } from "@/lib/format";
import { turkish, type Translator } from "@/lib/i18n/translate";
import { isInstallmentFinished } from "@/lib/payment";

export const REMINDER_DAY_OPTIONS = [1, 3, 7] as const;
export type ReminderDayOption = (typeof REMINDER_DAY_OPTIONS)[number];

export const TRIAL_REMINDER_DAYS = [3, 1] as const;

export const NOTIFICATION_TYPES = {
  renewal: "renewal",
  trial3: "trial_3",
  trial1: "trial_1",
  resume: "resume",
} as const;

export type NotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

const DAY_MS = 86_400_000;
const MAX_OCCURRENCE_STEPS = 2400;

export type ReminderSubscription = {
  id: string;
  name: string;
  priceMinor: number;
  currency: string;
  billingCycle: BillingCycleValue;
  startDate: Date;
  nextRenewalDate: Date;
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
  trialEndsAt: Date | null;
  autoRenew: boolean;
  installmentCount?: number | null;
  installmentPaid?: number;
  resumeDate?: Date | null;
  pauseNote?: string | null;
};

export type DueReminder = {
  subscriptionId: string;
  type: NotificationType;
  scheduledFor: Date;
  eventDate: Date;
  title: string;
  body: string;
};

export function isReminderDayOption(value: number): value is ReminderDayOption {
  return (REMINDER_DAY_OPTIONS as readonly number[]).includes(value);
}

export function normalizeReminderDays(value: number): ReminderDayOption {
  return isReminderDayOption(value) ? value : 3;
}

export function utcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(utcDay(date).getTime() + days * DAY_MS);
}

export function daysBetweenUtc(from: Date, to: Date): number {
  return Math.round((utcDay(to).getTime() - utcDay(from).getTime()) / DAY_MS);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function isFeb29(date: Date): boolean {
  return date.getUTCMonth() === 1 && date.getUTCDate() === 29;
}

export function yearlyOccurrenceInYear(startDate: Date, year: number): Date {
  const month = startDate.getUTCMonth();
  const day = startDate.getUTCDate();

  if (month === 1 && day === 29 && !isLeapYear(year)) {
    return new Date(Date.UTC(year, 1, 28));
  }

  return new Date(Date.UTC(year, month, day));
}

export function reminderDateForEvent(options: {
  eventDate: Date;
  daysBefore: number;
  startDate: Date;
  billingCycle: BillingCycleValue;
}): Date {
  const event = utcDay(options.eventDate);
  const yearlyFeb29 =
    options.billingCycle === "YEARLY" && isFeb29(options.startDate);

  if (yearlyFeb29 && !isLeapYear(event.getUTCFullYear())) {
    const conceptual = new Date(Date.UTC(event.getUTCFullYear(), 2, 1));
    return addUtcDays(conceptual, -options.daysBefore);
  }

  return addUtcDays(event, -options.daysBefore);
}

export function reminderCopy(options: {
  name: string;
  priceMinor: number;
  currency: string;
  eventDate: Date;
  kind: "renewal" | "trial" | "resume";
  now?: Date;
  t?: Translator;
}): { title: string; body: string } {
  const t = options.t ?? turkish;
  const name = t(options.name);
  const when = formatRelative(options.eventDate, options.now, t.locale);
  const amount = formatMoney(options.priceMinor, options.currency, t.locale);

  if (options.kind === "resume") {
    const title = t("{ad} için dönüş tarihi geldi", { ad: name });
    return {
      title,
      body: t(
        "{ad} hâlâ duruyor. Devam ettirmek istersen aboneliği açıp kendin başlat.",
        { ad: name },
      ),
    };
  }

  if (options.kind === "trial") {
    const days = daysBetweenUtc(
      istanbulTodayUtc(options.now),
      utcDay(options.eventDate),
    );
    if (days === 1) {
      return {
        title: t("Bekçi kedi: Yarın para çekecekler"),
        body: t("{ad} denemesi yarın bitiyor. Yarın para çekecekler.", {
          ad: name,
        }),
      };
    }
    const title = t("{ad} denemesi {zaman} bitecek", { ad: name, zaman: when });
    return {
      title,
      body: t("{ad} deneme süresi {zaman} sona eriyor.", {
        ad: name,
        zaman: when,
      }),
    };
  }

  const title = t("{ad} {tutar} {zaman} yenilenecek", {
    ad: name,
    tutar: amount,
    zaman: when,
  });
  return {
    title,
    body: t("{ad} aboneliğin {tutar} tutarıyla {zaman} yenilenecek.", {
      ad: name,
      tutar: amount,
      zaman: when,
    }),
  };
}

function occurrencesInWindow(
  item: ReminderSubscription,
  from: Date,
  to: Date,
): Date[] {
  const dates: Date[] = [];
  const anchorDay = renewalAnchorDay(item.startDate, item.nextRenewalDate);
  let next = utcDay(item.nextRenewalDate);
  let steps = 0;

  if (item.billingCycle === "YEARLY" && isFeb29(item.startDate)) {
    const startYear = from.getUTCFullYear();
    const endYear = to.getUTCFullYear();
    for (let year = startYear; year <= endYear; year += 1) {
      const occurrence = yearlyOccurrenceInYear(item.startDate, year);
      if (
        occurrence.getTime() >= from.getTime() &&
        occurrence.getTime() <= to.getTime()
      ) {
        dates.push(occurrence);
      }
    }
    return dates;
  }

  while (next.getTime() < from.getTime() && steps < MAX_OCCURRENCE_STEPS) {
    next = addBillingCycle(next, item.billingCycle, anchorDay);
    steps += 1;
  }

  const remaining =
    item.installmentCount == null
      ? null
      : Math.max(0, item.installmentCount - (item.installmentPaid ?? 0));

  while (next.getTime() <= to.getTime() && steps < MAX_OCCURRENCE_STEPS) {
    if (remaining !== null && dates.length >= remaining) {
      break;
    }
    dates.push(next);
    next = addBillingCycle(next, item.billingCycle, anchorDay);
    steps += 1;
  }

  return dates;
}

export function collectDueReminders(options: {
  subscriptions: ReminderSubscription[];
  reminderDaysBefore: number;
  notifyRenewals: boolean;
  now?: Date;
  t?: Translator;
}): DueReminder[] {
  const today = istanbulTodayUtc(options.now);
  const daysBefore = normalizeReminderDays(options.reminderDaysBefore);
  const windowEnd = addUtcDays(today, Math.max(daysBefore, 3));
  const due: DueReminder[] = [];

  for (const item of options.subscriptions) {
    if (item.status === "PAUSED") {
      if (!item.resumeDate) {
        continue;
      }
      const resumeDay = utcDay(item.resumeDate);
      if (resumeDay.getTime() > today.getTime()) {
        continue;
      }
      const copy = reminderCopy({
        name: item.name,
        priceMinor: item.priceMinor,
        currency: item.currency,
        eventDate: resumeDay,
        kind: "resume",
        now: options.now,
        t: options.t,
      });
      due.push({
        subscriptionId: item.id,
        type: NOTIFICATION_TYPES.resume,
        scheduledFor: resumeDay,
        eventDate: resumeDay,
        title: copy.title,
        body: copy.body,
      });
      continue;
    }

    if (!options.notifyRenewals) {
      continue;
    }

    if (item.status !== "ACTIVE" && item.status !== "TRIAL") {
      continue;
    }
    if (
      isInstallmentFinished({
        installmentCount: item.installmentCount ?? null,
        installmentPaid: item.installmentPaid ?? 0,
      })
    ) {
      continue;
    }

    if (item.status === "TRIAL" && item.trialEndsAt) {
      const trialEnd = utcDay(item.trialEndsAt);
      for (const trialDays of TRIAL_REMINDER_DAYS) {
        const reminderDay = addUtcDays(trialEnd, -trialDays);
        if (reminderDay.getTime() !== today.getTime()) {
          continue;
        }
        if (trialEnd.getTime() < today.getTime()) {
          continue;
        }

        const type =
          trialDays === 3
            ? NOTIFICATION_TYPES.trial3
            : NOTIFICATION_TYPES.trial1;
        const copy = reminderCopy({
          name: item.name,
          priceMinor: item.priceMinor,
          currency: item.currency,
          eventDate: trialEnd,
          kind: "trial",
          now: options.now,
          t: options.t,
        });
        due.push({
          subscriptionId: item.id,
          type,
          scheduledFor: trialEnd,
          eventDate: trialEnd,
          title: copy.title,
          body: copy.body,
        });
      }
    }

    if (!item.autoRenew) {
      continue;
    }

    const events = occurrencesInWindow(item, today, windowEnd);
    for (const eventDate of events) {
      const reminderDay = reminderDateForEvent({
        eventDate,
        daysBefore,
        startDate: item.startDate,
        billingCycle: item.billingCycle,
      });
      if (reminderDay.getTime() !== today.getTime()) {
        continue;
      }

      const copy = reminderCopy({
        name: item.name,
        priceMinor: item.priceMinor,
        currency: item.currency,
        eventDate,
        kind: "renewal",
        now: options.now,
        t: options.t,
      });
      due.push({
        subscriptionId: item.id,
        type: NOTIFICATION_TYPES.renewal,
        scheduledFor: eventDate,
        eventDate,
        title: copy.title,
        body: copy.body,
      });
    }
  }

  return due;
}

/** Süresi dolan kaydın yeni durumu; değişiklik gerekmiyorsa null. */
export function expiredStatus(
  item: Pick<
    ReminderSubscription,
    "status" | "trialEndsAt" | "nextRenewalDate" | "autoRenew"
  >,
  now: Date = new Date(),
): "ACTIVE" | "CANCELLED" | null {
  const today = istanbulTodayUtc(now).getTime();

  if (item.status === "TRIAL") {
    if (!item.trialEndsAt || utcDay(item.trialEndsAt).getTime() >= today) {
      return null;
    }
    return item.autoRenew ? "ACTIVE" : "CANCELLED";
  }

  if (
    item.status === "ACTIVE" &&
    !item.autoRenew &&
    utcDay(item.nextRenewalDate).getTime() < today
  ) {
    return "CANCELLED";
  }

  return null;
}

export function notificationDedupeKey(item: {
  subscriptionId: string;
  type: string;
  scheduledFor: Date;
}): string {
  return `${item.subscriptionId}:${item.type}:${toIsoDateUtc(item.scheduledFor)}`;
}
