import { describe, expect, it } from "vitest";

import { parseIsoDateUtc, toMonthly } from "@/lib/calc";
import {
  costPerUse,
  estimatedMonthlyUses,
  isFutureUsageDate,
  isUnusedForDays,
  monthlyCostMinor,
  monthlyUsageCount,
  resolveCheckInDate,
  usageStripDays,
  usageWindowStart,
  weekStartMonday,
} from "@/lib/usage";

const now = new Date("2026-12-22T12:00:00.000Z");

describe("monthlyUsageCount", () => {
  it("check-in varsa son 30 gün sayısını kullanır", () => {
    expect(
      monthlyUsageCount({
        checkInCount30: 4,
        hasAnyCheckIn: true,
        frequency: "DAILY",
      }),
    ).toBe(4);
  });

  it("check-in yoksa tahmini sıklığı kullanır", () => {
    expect(
      monthlyUsageCount({
        checkInCount30: 0,
        hasAnyCheckIn: false,
        frequency: "MONTHLY_FEW",
      }),
    ).toBe(3);
  });

  it("sıklık yoksa varsayılan ayda birkaç tahminini kullanır", () => {
    expect(estimatedMonthlyUses(null)).toBe(3);
  });

  it("check-in geçmişi olup son 30 günde yoksa 0 döner", () => {
    expect(
      monthlyUsageCount({
        checkInCount30: 0,
        hasAnyCheckIn: true,
        frequency: "DAILY",
      }),
    ).toBe(0);
  });
});

describe("costPerUse", () => {
  it("229,99 ₺ / 3 kullanımı 76,66 ₺ yapar", () => {
    const result = costPerUse(22999, 3);
    expect(result).toEqual({
      kind: "cost",
      monthlyMinor: 22999,
      usageCount: 3,
      costPerUseMinor: 7666,
      band: "fair",
    });
  });

  it("0 kullanımda maliyeti sonsuz yerine kullanılmadı sayar", () => {
    expect(costPerUse(22999, 0)).toEqual({
      kind: "unused",
      monthlyMinor: 22999,
      usageCount: 0,
    });
  });

  it("deneme aboneliğinde aylık maliyeti 0 tutar", () => {
    expect(
      monthlyCostMinor({
        priceMinor: 22999,
        billingCycle: "MONTHLY",
        status: "TRIAL",
      }),
    ).toBe(0);
    expect(costPerUse(0, 3)).toMatchObject({
      kind: "cost",
      costPerUseMinor: 0,
      band: "cheap",
    });
  });

  it("aktif abonelikte aylık eşdeğeri kullanır", () => {
    expect(
      monthlyCostMinor({
        priceMinor: 120000,
        billingCycle: "YEARLY",
        status: "ACTIVE",
      }),
    ).toBe(toMonthly(120000, "YEARLY"));
  });
});

describe("isUnusedForDays", () => {
  it("30 gündür kullanılmayanı işaretler", () => {
    expect(isUnusedForDays(parseIsoDateUtc("2026-11-22")!, now)).toBe(true);
  });

  it("29 gün önce kullanılanı işaretlemez", () => {
    expect(isUnusedForDays(parseIsoDateUtc("2026-11-23")!, now)).toBe(false);
  });

  it("hiç kullanım yoksa işaretlemez", () => {
    expect(isUnusedForDays(null, now)).toBe(false);
  });
});

describe("resolveCheckInDate", () => {
  it("tarih yoksa bugünü kullanır", () => {
    const result = resolveCheckInDate(undefined, now);
    expect(result).toEqual({
      ok: true,
      date: parseIsoDateUtc("2026-12-22"),
    });
  });

  it("gelecek tarihi reddeder", () => {
    expect(resolveCheckInDate("2026-12-23", now)).toEqual({
      ok: false,
      error: "Gelecek bir tarihe kullanım kaydı eklenemez.",
    });
    expect(isFutureUsageDate(parseIsoDateUtc("2026-12-23")!, now)).toBe(true);
  });
});

describe("usage calendar helpers", () => {
  it("son 30 gün penceresini bugün dahil 30 gün tutar", () => {
    expect(usageWindowStart(now).toISOString()).toBe(
      parseIsoDateUtc("2026-11-23")!.toISOString(),
    );
  });

  it("haftayı pazartesi başlatır", () => {
    expect(weekStartMonday(now).toISOString()).toBe(
      parseIsoDateUtc("2026-12-21")!.toISOString(),
    );
  });

  it("son 8 haftayı 56 gün olarak işaretler", () => {
    const days = usageStripDays([parseIsoDateUtc("2026-12-22")!], now);
    expect(days).toHaveLength(56);
    expect(days[0]?.iso).toBe("2026-10-28");
    expect(days.at(-1)).toEqual({ iso: "2026-12-22", used: true });
  });
});
