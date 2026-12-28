import {
  renewalAnchorDay,
  toIsoDateUtc,
  type BillingCycleValue,
} from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import type { CalendarSubscription } from "@/lib/calendar";
import { utcDay } from "@/lib/reminders";
import { turkish, type Translator } from "@/lib/i18n/translate";
import { remainingInstallmentPayments } from "@/lib/payment";

/** Tüm gün süren ödeme gününden 15 saat önce: bir gün önce saat 09.00. */
const REMINDER_TRIGGER = "-PT15H";

function foldIcsLine(line: string): string {
  if (line.length <= 75) {
    return line;
  }

  const parts: string[] = [];
  let remaining = line;
  parts.push(remaining.slice(0, 75));
  remaining = remaining.slice(75);
  while (remaining.length > 0) {
    parts.push(` ${remaining.slice(0, 74)}`);
    remaining = remaining.slice(74);
  }
  return parts.join("\r\n");
}

export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/** Ayın 29-31. günlerinde kısa aylar atlanmasın diye ayın son uygun günü seçilir. */
function monthDayRule(anchorDay: number): string {
  if (anchorDay <= 28) {
    return "";
  }
  const days = [28, 29, 30, 31].filter((day) => day <= anchorDay);
  return `;BYMONTHDAY=${days.join(",")};BYSETPOS=-1`;
}

function rruleFor(cycle: BillingCycleValue, anchorDay: number): string {
  switch (cycle) {
    case "WEEKLY":
      return "FREQ=WEEKLY";
    case "MONTHLY":
      return `FREQ=MONTHLY${monthDayRule(anchorDay)}`;
    case "QUARTERLY":
      return `FREQ=MONTHLY;INTERVAL=3${monthDayRule(anchorDay)}`;
    case "YEARLY":
      return "FREQ=YEARLY";
  }
}

function icsDate(date: Date): string {
  return toIsoDateUtc(date).replace(/-/g, "");
}

function stampUtc(now: Date): string {
  const iso = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  return iso;
}

export function buildRenewalCalendar(options: {
  items: CalendarSubscription[];
  now?: Date;
  t?: Translator;
}): string {
  const t = options.t ?? turkish;
  const now = options.now ?? new Date();
  const stamp = stampUtc(now);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abonem//Yenileme Takvimi//TR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(t("Abonem yenilemeleri"))}`,
  ];

  for (const item of options.items) {
    if (
      (item.status !== "ACTIVE" && item.status !== "TRIAL") ||
      item.autoRenew === false
    ) {
      continue;
    }

    const remaining = remainingInstallmentPayments({
      installmentCount: item.installmentCount ?? null,
      installmentPaid: item.installmentPaid ?? 0,
    });
    if (remaining === 0) {
      continue;
    }

    const start = utcDay(item.nextRenewalDate);
    const rule = rruleFor(
      item.billingCycle,
      renewalAnchorDay(item.startDate, item.nextRenewalDate),
    );
    const summary = escapeIcsText(t("{ad} yenileme", { ad: t(item.name) }));
    const description = escapeIcsText(
      `${item.name} ${formatMoney(item.priceMinor, item.currency, t.locale)}`,
    );

    lines.push(
      "BEGIN:VEVENT",
      `UID:${item.id}@abonem`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(start)}`,
      `DTEND;VALUE=DATE:${icsDate(new Date(start.getTime() + 86_400_000))}`,
      `RRULE:${remaining === null ? rule : `${rule};COUNT=${remaining}`}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${summary}`,
      `TRIGGER:${REMINDER_TRIGGER}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}
