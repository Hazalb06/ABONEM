import { describe, expect, it } from "vitest";

import { parseIsoDateUtc } from "@/lib/calc";
import type { CalendarSubscription } from "@/lib/calendar";
import { buildRenewalCalendar, escapeIcsText } from "@/lib/ics";

const item: CalendarSubscription = {
  id: "sub_1",
  name: "Netflix",
  brandColor: null,
  priceMinor: 22999,
  currency: "TRY",
  billingCycle: "MONTHLY",
  startDate: parseIsoDateUtc("2026-01-23")!,
  nextRenewalDate: parseIsoDateUtc("2026-12-23")!,
  status: "ACTIVE",
};

describe("buildRenewalCalendar", () => {
  it("Google Takvim için geçerli VCALENDAR üretir", () => {
    const ics = buildRenewalCalendar({
      items: [item],
      now: new Date("2026-12-22T10:00:00.000Z"),
    });
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("VERSION:2.0");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("UID:sub_1@abonem");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261223");
    expect(ics).toContain("RRULE:FREQ=MONTHLY");
    expect(ics).toContain("SUMMARY:Netflix yenileme");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics.includes("\r\n")).toBe(true);
  });

  it("özel karakterleri kaçışlar", () => {
    expect(escapeIcsText("A, B; C")).toBe("A\\, B\\; C");
  });
});
