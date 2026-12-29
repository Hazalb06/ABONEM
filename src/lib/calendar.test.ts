import { describe, expect, it } from "vitest";

import { parseIsoDateUtc, type FxRates } from "@/lib/calc";
import {
  buildMonthGrid,
  listUpcomingPayments,
  parseMonthParam,
  type CalendarSubscription,
} from "@/lib/calendar";

const rates: FxRates = { USD: "34.52", EUR: "37.10" };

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

describe("parseMonthParam", () => {
  it("geçersiz ayda İstanbul'daki bu aya döner", () => {
    expect(parseMonthParam("nope", new Date("2026-12-22T10:00:00.000Z"))).toEqual(
      { year: 2026, monthIndex: 11 },
    );
  });
});

describe("buildMonthGrid", () => {
  it("ödeme gününe servis ve gün toplamını koyar", () => {
    const days = buildMonthGrid({
      year: 2026,
      monthIndex: 11,
      items: [item],
      rates,
      now: new Date("2026-12-22T10:00:00.000Z"),
    });
    const day = days.find((entry) => entry.dateIso === "2026-12-23");
    expect(day?.payments).toHaveLength(1);
    expect(day?.totalBaseMinor).toBe(22999);
    expect(day?.heat).toBeGreaterThan(0);
    expect(days.find((entry) => entry.dateIso === "2026-12-22")?.isToday).toBe(
      true,
    );
  });
});

describe("listUpcomingPayments", () => {
  it("her aboneliğin yalnızca sıradaki ödemesini listeler", () => {
    const list = listUpcomingPayments(
      [item],
      rates,
      new Date("2026-12-22T10:00:00.000Z"),
    );
    expect(list.map((entry) => entry.dateIso)).toEqual(["2026-12-23"]);
  });
});
