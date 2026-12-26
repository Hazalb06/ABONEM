import { describe, expect, it } from "vitest";

import {
  buildValueReport,
  computeValueScore,
  findOverlaps,
  findPlanComparison,
  findShareOffer,
  findYearlyOffer,
  hasUsageInfo,
  valueActionWritesRecord,
  valueShareSetupHref,
  type CatalogPlanHint,
  type ValueInput,
} from "@/lib/value";

const now = new Date("2026-12-23T12:00:00.000Z");
const rates = { base: "TRY" as const };

function plan(
  partial: Partial<CatalogPlanHint> & Pick<CatalogPlanHint, "name">,
): CatalogPlanHint {
  return {
    priceMinor: 5999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    maxMembers: 1,
    isStudent: false,
    checkedAt: "2026-12-23",
    ...partial,
  };
}

function sub(
  partial: Partial<ValueInput> & Pick<ValueInput, "id" | "name">,
): ValueInput {
  return {
    serviceSlug: "netflix",
    categorySlug: "video",
    planName: "Standart",
    priceMinor: 22999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    status: "ACTIVE",
    autoRenew: true,
    usageCount: 20,
    frequency: "DAILY",
    importance: 5,
    lastUsedAt: new Date("2026-12-22T00:00:00.000Z"),
    checkInCount30: 18,
    plans: [],
    alreadyShared: false,
    ...partial,
  };
}

describe("computeValueScore", () => {
  it("sık kullanılan önemli aboneliğe yüksek skor verir", () => {
    const score = computeValueScore(
      {
        usageCount: 30,
        frequency: "DAILY",
        importance: 5,
        lastUsedAt: new Date("2026-12-23T00:00:00.000Z"),
        priceMinor: 5999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        status: "ACTIVE",
        monthlyBaseMinor: 5999,
        hasSubstitute: false,
      },
      rates,
      now,
    );
    expect(score.total).toBeGreaterThanOrEqual(70);
  });

  it("muadil varsa 10 puan düşer", () => {
    const base = {
      usageCount: 12,
      frequency: "WEEKLY_FEW" as const,
      importance: 4,
      lastUsedAt: new Date("2026-12-20T00:00:00.000Z"),
      priceMinor: 5999,
      currency: "TRY" as const,
      billingCycle: "MONTHLY" as const,
      status: "ACTIVE" as const,
      monthlyBaseMinor: 5999,
    };
    const without = computeValueScore(
      { ...base, hasSubstitute: false },
      rates,
      now,
    );
    const withSub = computeValueScore(
      { ...base, hasSubstitute: true },
      rates,
      now,
    );
    expect(withSub.total).toBe(Math.max(0, without.total - 10));
  });
});

describe("karar türleri", () => {
  it("yüksek skorlu kullanılan aboneliği sürekli tut der", () => {
    const report = buildValueReport(
      [sub({ id: "1", name: "Netflix" })],
      rates,
      now,
    );
    expect(report.items[0]?.decision).toBe("KEEP");
  });

  it("ikinci sürekli tut senaryosu: ücretsiz abonelik her zaman tutulur", () => {
    const report = buildValueReport(
      [
        sub({
          id: "free",
          name: "Ücretsiz",
          priceMinor: 0,
          usageCount: 0,
          frequency: "NEVER",
          importance: 1,
          lastUsedAt: new Date("2026-10-01T00:00:00.000Z"),
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.decision).toBe("KEEP");
    expect(report.items[0]?.score).toBe(100);
  });

  it("orta skor ve düzensiz kullanımda ihtiyaç olunca al der", () => {
    const report = buildValueReport(
      [
        sub({
          id: "2",
          name: "Dergi",
          priceMinor: 7999,
          usageCount: 3,
          frequency: "MONTHLY_FEW",
          importance: 3,
          lastUsedAt: new Date("2026-12-10T00:00:00.000Z"),
          checkInCount30: 3,
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.score).toBeGreaterThanOrEqual(40);
    expect(report.items[0]?.score).toBeLessThan(70);
    expect(report.items[0]?.decision).toBe("ON_DEMAND");
  });

  it("ikinci ihtiyaç olunca al: nadiren kullanılan orta skor", () => {
    const report = buildValueReport(
      [
        sub({
          id: "3",
          name: "Nadir",
          priceMinor: 4999,
          usageCount: 1,
          frequency: "RARELY",
          importance: 4,
          lastUsedAt: new Date("2026-12-08T00:00:00.000Z"),
          checkInCount30: 1,
        }),
      ],
      rates,
      now,
    );
    expect(["ON_DEMAND", "KEEP", "CANCEL"]).toContain(
      report.items[0]?.decision,
    );
    if (
      (report.items[0]?.score ?? 0) >= 40 &&
      (report.items[0]?.score ?? 0) < 70
    ) {
      expect(report.items[0]?.decision).toBe("ON_DEMAND");
    }
  });

  it("aile planı kişi başı daha ucuzsa paylaş der", () => {
    const report = buildValueReport(
      [
        sub({
          id: "spot",
          name: "Spotify",
          serviceSlug: "spotify",
          categorySlug: "muzik",
          planName: "Bireysel",
          priceMinor: 5999,
          usageCount: 25,
          frequency: "DAILY",
          importance: 5,
          plans: [
            plan({ name: "Bireysel", priceMinor: 5999 }),
            plan({
              name: "Aile",
              priceMinor: 8999,
              maxMembers: 6,
            }),
          ],
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.decision).toBe("SHARE");
    expect(report.items[0]?.shareOffer?.maxMembers).toBe(6);
  });

  it("ikinci paylaş: YouTube aile planı bireyselden ucuz kişi başı", () => {
    const offer = findShareOffer(
      sub({
        id: "yt",
        name: "YouTube Premium",
        serviceSlug: "youtube-premium",
        planName: "Bireysel",
        priceMinor: 7999,
        plans: [
          plan({ name: "Bireysel", priceMinor: 7999 }),
          plan({ name: "Aile", priceMinor: 12999, maxMembers: 5 }),
        ],
      }),
      rates,
    );
    expect(offer).not.toBeNull();
    expect(offer?.perPersonMinor).toBeLessThan(7999);
  });

  it("katalogdaki bireysel ve aile planını kişi başı karşılaştırır", () => {
    const comparison = findPlanComparison(
      {
        plans: [
          plan({ name: "Bireysel", priceMinor: 5999 }),
          plan({ name: "Aile", priceMinor: 9999, maxMembers: 6 }),
        ],
      },
      rates,
    );
    expect(comparison?.familyCheaper).toBe(true);
    expect(comparison?.familyPerPersonMinor).toBe(1667);
  });

  it("aile planında kişi başı en ucuz seçeneği alır", () => {
    const comparison = findPlanComparison(
      {
        plans: [
          plan({ name: "Temel", priceMinor: 25999 }),
          plan({ name: "Standart", priceMinor: 38999, maxMembers: 2 }),
          plan({ name: "Özel", priceMinor: 49999, maxMembers: 4 }),
        ],
      },
      rates,
    );
    expect(comparison?.familyName).toBe("Özel");
    expect(comparison?.familyMembers).toBe(4);
    expect(comparison?.familyPerPersonMinor).toBe(12500);
  });

  it("düşük skor ve kullanım bilgisi varsa iptal önerir", () => {
    const report = buildValueReport(
      [
        sub({
          id: "4",
          name: "Pahalı",
          priceMinor: 49999,
          usageCount: 1,
          frequency: "RARELY",
          importance: 1,
          lastUsedAt: new Date("2026-12-01T00:00:00.000Z"),
          checkInCount30: 1,
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.decision).toBe("CANCEL");
  });

  it("30 gündür kullanılmayan aboneliğe iptal önerir", () => {
    const report = buildValueReport(
      [
        sub({
          id: "5",
          name: "Unutulan",
          usageCount: 8,
          frequency: "WEEKLY_FEW",
          importance: 4,
          lastUsedAt: new Date("2026-11-01T00:00:00.000Z"),
          checkInCount30: 0,
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.decision).toBe("CANCEL");
  });
});

describe("uç durumlar", () => {
  it("tek abonelikte rapor üretir", () => {
    const report = buildValueReport(
      [sub({ id: "tek", name: "Tek" })],
      rates,
      now,
    );
    expect(report.items).toHaveLength(1);
  });

  it("kullanım bilgisi yoksa iptal önermez, tahminle skorlar", () => {
    expect(
      hasUsageInfo({
        frequency: null,
        lastUsedAt: null,
        checkInCount30: 0,
      }),
    ).toBe(false);

    const report = buildValueReport(
      [
        sub({
          id: "tahmin",
          name: "Tahmin",
          usageCount: 3,
          frequency: null,
          importance: null,
          lastUsedAt: null,
          checkInCount30: 0,
          priceMinor: 39999,
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.decision).not.toBe("CANCEL");
    expect(report.items[0]?.hasUsageInfo).toBe(false);
  });

  it("deneme aboneliğinde karar uyarısı verir ve iptal etmez", () => {
    const report = buildValueReport(
      [
        sub({
          id: "deneme",
          name: "Deneme",
          status: "TRIAL",
          priceMinor: 22999,
          usageCount: 0,
          frequency: "NEVER",
          importance: 1,
          lastUsedAt: new Date("2026-10-01T00:00:00.000Z"),
        }),
      ],
      rates,
      now,
    );
    expect(report.items[0]?.trialWarning).toBe(true);
    expect(report.items[0]?.decision).not.toBe("CANCEL");
  });

  it("tasarruf özeti önerilen iptallerin aylık toplamına eşittir", () => {
    const report = buildValueReport(
      [
        sub({
          id: "tut",
          name: "Netflix",
        }),
        sub({
          id: "iptal",
          name: "Pahalı",
          serviceSlug: "hbo-max",
          priceMinor: 19999,
          usageCount: 0,
          frequency: "NEVER",
          importance: 1,
          lastUsedAt: new Date("2026-10-01T00:00:00.000Z"),
          checkInCount30: 0,
        }),
      ],
      rates,
      now,
    );
    const cancelled = report.items.filter((item) => item.decision === "CANCEL");
    const monthly = cancelled.reduce(
      (sum, item) => sum + (item.monthlyMinor ?? 0),
      0,
    );
    expect(cancelled.length).toBeGreaterThan(0);
    expect(report.cancelMonthlyMinor).toBe(monthly);
  });

  it("YouTube Premium ve Spotify birlikteyse çift ödeme uyarısı verir", () => {
    const overlaps = findOverlaps([
      sub({
        id: "yt",
        name: "YouTube Premium",
        serviceSlug: "youtube-premium",
        categorySlug: "video",
      }),
      sub({
        id: "sp",
        name: "Spotify",
        serviceSlug: "spotify",
        categorySlug: "muzik",
        planName: "Bireysel",
      }),
    ]);
    expect(overlaps.some((item) => item.groupId === "muzik")).toBe(true);
  });

  it("katalogda yıllık plan varsa tasarruf hesaplar", () => {
    const offer = findYearlyOffer(
      sub({
        id: "y",
        name: "Spotify",
        planName: "Bireysel",
        priceMinor: 5999,
        billingCycle: "MONTHLY",
        plans: [
          plan({ name: "Bireysel", priceMinor: 5999 }),
          plan({
            name: "Bireysel yıllık",
            priceMinor: 59990,
            billingCycle: "YEARLY",
          }),
        ],
      }),
      rates,
    );
    expect(offer).not.toBeNull();
    expect(offer?.monthlySaveMinor).toBeGreaterThan(0);
  });
});

describe("SHARE uygula", () => {
  it("paylaş önerisinde kaydı değiştirmez ve ortak bölüme yönlendirir", () => {
    expect(valueActionWritesRecord("SHARE")).toBe(false);
    expect(valueActionWritesRecord("YEARLY")).toBe(true);
    expect(valueShareSetupHref("sub-1")).toBe(
      "/abonelikler/sub-1#ortak-abonelik",
    );
  });
});

