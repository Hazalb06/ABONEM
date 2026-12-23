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

  it("bir gün önce saat 09.00'a hatırlatma koyar", () => {
    const ics = buildRenewalCalendar({ items: [item] });
    expect(ics).toMatch(
      /BEGIN:VALARM\r\n[\s\S]*TRIGGER:-PT15H\r\nEND:VALARM\r\nEND:VEVENT/,
    );
  });

  it("31'inde yenilenen abonelikte kısa ayları atlamaz", () => {
    const ics = buildRenewalCalendar({
      items: [
        {
          ...item,
          startDate: parseIsoDateUtc("2026-01-31")!,
          nextRenewalDate: parseIsoDateUtc("2027-02-28")!,
        },
      ],
    });
    expect(ics.replace(/\r\n /g, "")).toContain(
      "RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1",
    );
  });

  it("otomatik yenilemesi kapalı aboneliği takvime eklemez", () => {
    const ics = buildRenewalCalendar({
      items: [{ ...item, autoRenew: false }],
    });
    expect(ics).not.toContain("BEGIN:VEVENT");
  });

  it("özel karakterleri kaçışlar", () => {
    expect(escapeIcsText("A, B; C")).toBe("A\\, B\\; C");
  });
});
