import { toIsoDateUtc, type BillingCycleValue } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import type { CalendarSubscription } from "@/lib/calendar";
import { utcDay } from "@/lib/reminders";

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

function rruleFor(cycle: BillingCycleValue): string {
  switch (cycle) {
    case "WEEKLY":
      return "FREQ=WEEKLY";
    case "MONTHLY":
      return "FREQ=MONTHLY";
    case "QUARTERLY":
      return "FREQ=MONTHLY;INTERVAL=3";
    case "YEARLY":
      return "FREQ=YEARLY";
  }
}

function icsDate(date: Date): string {
  return toIsoDateUtc(date).replace(/-/g, "");
}

function stampUtc(now: Date): string {
  const iso = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return iso;
}

export function buildRenewalCalendar(options: {
  items: CalendarSubscription[];
  now?: Date;
}): string {
  const now = options.now ?? new Date();
  const stamp = stampUtc(now);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abonem//Yenileme Takvimi//TR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Abonem yenilemeleri",
  ];

  for (const item of options.items) {
    if (item.status !== "ACTIVE" && item.status !== "TRIAL") {
      continue;
    }

    const start = utcDay(item.nextRenewalDate);
    const summary = escapeIcsText(`${item.name} yenileme`);
    const description = escapeIcsText(
      `${item.name} ${formatMoney(item.priceMinor, item.currency)}`,
    );

    lines.push(
      "BEGIN:VEVENT",
      `UID:${item.id}@abonem`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(start)}`,
      `DTEND;VALUE=DATE:${icsDate(new Date(start.getTime() + 86_400_000))}`,
      `RRULE:${rruleFor(item.billingCycle)}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}
