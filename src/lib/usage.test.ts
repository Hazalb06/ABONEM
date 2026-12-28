import { describe, expect, it } from "vitest";

import { parseIsoDateUtc, toMonthly } from "@/lib/calc";
import {
  addUtcDays,
  costPerUse,
  daysBetween,
  estimatedMonthlyUses,
  isFutureUsageDate,
  isTrackableStatus,
  isUnusedForDays,
  monthlyCostBaseMinor,
  monthlyCostMinor,
  hasFullUsageWindow,
  resolveMonthlyUsage,
  resolveCheckInDate,
  snapshotFor,
  usageDayUtc,
  usageStripDays,
  usageWindowStart,
  weekStartMonday,
} from "@/lib/usage";

const now = new Date("2026-12-22T12:00:00.000Z");

describe("resolveMonthlyUsage", () => {
  it("30 günlük kayıt varsa kayıt sayısını kullanır", () => {
    expect(
      resolveMonthlyUsage({
        checkInCount30: 4,
        fullWindow: true,
        frequency: "DAILY",
      }),
    ).toEqual({ count: 4, basis: "records" });
  });

  it("ilk 30 gün dolmadan tek check-in tahmini ezmez", () => {
    expect(
      resolveMonthlyUsage({
        checkInCount30: 1,
        fullWindow: false,
        frequency: "WEEKLY_FEW",
      }),
    ).toEqual({ count: 12, basis: "estimate" });
  });

  it("kayıt tahmini geçtiyse kaydı kullanır", () => {
    expect(
      resolveMonthlyUsage({
        checkInCount30: 5,
        fullWindow: false,
        frequency: "MONTHLY_FEW",
      }),
    ).toEqual({ count: 5, basis: "records" });
  });

  it("sıklık girilmediyse varsayımı belirtir", () => {
    expect(estimatedMonthlyUses(null)).toBe(3);
    expect(
      resolveMonthlyUsage({
        checkInCount30: 0,
        fullWindow: false,
        frequency: null,
      }),
    ).toEqual({ count: 3, basis: "assumed" });
  });

  it("kayıt geçmişi olup son 30 günde yoksa 0 döner", () => {
    expect(
      resolveMonthlyUsage({
        checkInCount30: 0,
        fullWindow: true,
        frequency: "DAILY",
      }).count,
    ).toBe(0);
  });

  it("30 günlük pencereyi ilk kayda göre belirler", () => {
    expect(hasFullUsageWindow(null, now)).toBe(false);
    expect(hasFullUsageWindow(parseIsoDateUtc("2026-11-24")!, now)).toBe(false);
    expect(hasFullUsageWindow(parseIsoDateUtc("2026-11-23")!, now)).toBe(true);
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

describe("başka para biriminde kullanım başı maliyet", () => {
  it("sınırları lira karşılığıyla kıyaslar", () => {
    // 5 CHF ≈ 300 TL: sayı küçük olsa da pahalıdır.
    expect(costPerUse(500, 1, "60")).toMatchObject({ band: "expensive" });
    expect(costPerUse(500, 1)).toMatchObject({ band: "cheap" });
    expect(costPerUse(500, 1, null)).toMatchObject({ band: null });
  });
});

describe("kullanım yardımcıları", () => {
  it("yalnızca aktif ve deneme kayıtlarını izler", () => {
    expect(isTrackableStatus("ACTIVE")).toBe(true);
    expect(isTrackableStatus("TRIAL")).toBe(true);
    expect(isTrackableStatus("PAUSED")).toBe(false);
    expect(isTrackableStatus("CANCELLED")).toBe(false);
  });

  it("eksik anlık görüntüde varsayılan kullanımı döner", () => {
    const snapshot = snapshotFor(new Map(), "yok");
    expect(snapshot.subscriptionId).toBe("yok");
    expect(snapshot.usageCount).toBe(3);
    expect(snapshot.checkedInToday).toBe(false);
  });

  it("geçersiz check-in tarihini reddeder", () => {
    expect(resolveCheckInDate("2026-02-31", now)).toEqual({
      ok: false,
      error: "Geçerli bir tarih seç.",
    });
  });

  it("dövizli aylık maliyeti kullanıcının kuruyla çevirir", () => {
    expect(
      monthlyCostBaseMinor(
        {
          priceMinor: 2000,
          currency: "USD",
          billingCycle: "MONTHLY",
          status: "ACTIVE",
        },
        { USD: "34.52", EUR: null },
      ),
    ).toBe(69040);
    expect(
      monthlyCostBaseMinor(
        {
          priceMinor: 2000,
          currency: "USD",
          billingCycle: "MONTHLY",
          status: "ACTIVE",
        },
        { USD: null, EUR: null },
      ),
    ).toBeNull();
  });

  it("gün farkını ve UTC gününü hesaplar", () => {
    const start = parseIsoDateUtc("2026-12-20")!;
    expect(daysBetween(start, parseIsoDateUtc("2026-12-22")!)).toBe(2);
    expect(addUtcDays(start, 2).toISOString()).toBe(
      parseIsoDateUtc("2026-12-22")!.toISOString(),
    );
    expect(usageDayUtc(new Date("2026-12-22T15:00:00.000Z")).toISOString()).toBe(
      parseIsoDateUtc("2026-12-22")!.toISOString(),
    );
  });
});
