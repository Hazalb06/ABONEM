import { describe, expect, it } from "vitest";

import { monthlyTotal, parseIsoDateUtc, type FxRates } from "@/lib/calc";
import {
  billedSpendBySubscription,
  billedSpendInRange,
  currentMonthlyCategorySpend,
  hasPastSpendHistory,
  historyMissingRate,
  isAnalysisPeriod,
  isSpendingStatus,
  monthHasSpendData,
  monthKeyOf,
  monthSpendChange,
  monthlyEquivalentSeries,
  monthlyEquivalentSpend,
  monthlySpendHistory,
  monthlySpendProjection,
  parseMonthKey,
  periodCategorySpend,
  previousMonthKey,
  cycleAtDate,
  priceAtDate,
  shouldRecordPriceHistory,
  yearDateRange,
  type HistorySubscription,
  type PriceHistoryEntry,
} from "@/lib/history";

const rates: FxRates = {
  USD: "34.52",
  EUR: "37.10",
};

const now = new Date("2026-12-22T12:00:00.000Z");

function sub(
  overrides: Partial<HistorySubscription> &
    Pick<HistorySubscription, "id" | "priceMinor" | "billingCycle" | "startDate">,
): HistorySubscription {
  return {
    currency: "TRY",
    status: "ACTIVE",
    endedAt: null,
    categorySlug: "video",
    categoryName: "Video",
    ...overrides,
  };
}

describe("priceAtDate", () => {
  it("fiyat geçmişinden o günkü tutarı seçer", () => {
    const subscription = sub({
      id: "netflix",
      priceMinor: 22999,
      billingCycle: "MONTHLY",
      startDate: parseIsoDateUtc("2026-01-10")!,
    });
    const history: PriceHistoryEntry[] = [
      {
        subscriptionId: "netflix",
        oldPriceMinor: 19999,
        newPriceMinor: 22999,
        changedAt: new Date("2026-06-15T00:00:00.000Z"),
      },
    ];

    expect(
      priceAtDate(subscription, history, parseIsoDateUtc("2026-06-10")!),
    ).toBe(19999);
    expect(
      priceAtDate(subscription, history, parseIsoDateUtc("2026-06-15")!),
    ).toBe(22999);
  });
});

describe("monthlySpendHistory", () => {
  it("son 12 ay için en fazla 12 nokta döner", () => {
    const series = monthlySpendHistory(
      [
        sub({
          id: "month",
          priceMinor: 10000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2025-01-05")!,
        }),
      ],
      [],
      12,
      rates,
      now,
    );

    expect(series).toHaveLength(12);
    expect(series[0]?.key).toBe("2026-01");
    expect(series[11]?.key).toBe("2026-12");
    expect(series.every((item) => item.totalMinor === 10000)).toBe(true);
  });

  it("yıllık ödemeyi yalnızca yenileme ayına yazar", () => {
    const series = monthlySpendHistory(
      [
        sub({
          id: "year",
          priceMinor: 120000,
          billingCycle: "YEARLY",
          startDate: parseIsoDateUtc("2026-03-08")!,
        }),
      ],
      [],
      12,
      rates,
      now,
    );

    const march = series.find((item) => item.key === "2026-03");
    const april = series.find((item) => item.key === "2026-04");
    expect(march?.totalMinor).toBe(120000);
    expect(april?.totalMinor).toBe(0);
  });

  it("karşılaştırmada yıllık ödemeyi aylık karşılığıyla sayar", () => {
    const spend = monthlyEquivalentSpend(
      [
        sub({
          id: "year",
          priceMinor: 120000,
          billingCycle: "YEARLY",
          startDate: parseIsoDateUtc("2026-03-08")!,
        }),
      ],
      [],
      2026,
      4,
      rates,
      now,
    );
    expect(spend.totalMinor).toBe(10000);
  });

  it("değişen tutarda geçmiş ayın kaydı bozulmaz", () => {
    const subscription = sub({
      id: "fatura",
      priceMinor: 12000,
      billingCycle: "MONTHLY",
      startDate: parseIsoDateUtc("2026-10-05")!,
      amountKind: "VARIABLE",
      monthlyAmounts: [
        { monthKey: "2026-10", amountMinor: 8000 },
        { monthKey: "2026-11", amountMinor: 9500 },
      ],
    });

    expect(priceAtDate(subscription, [], parseIsoDateUtc("2026-10-05")!)).toBe(
      8000,
    );
    expect(priceAtDate(subscription, [], parseIsoDateUtc("2026-11-05")!)).toBe(
      9500,
    );
    expect(priceAtDate(subscription, [], parseIsoDateUtc("2026-12-05")!)).toBe(
      9500,
    );
  });

  it("iptal tarihinden sonraki ödemeleri saymaz", () => {
    const series = monthlySpendHistory(
      [
        sub({
          id: "old",
          priceMinor: 5000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-08-10")!,
          status: "CANCELLED",
          endedAt: parseIsoDateUtc("2026-10-10")!,
        }),
      ],
      [],
      12,
      rates,
      now,
    );

    expect(series.find((item) => item.key === "2026-10")?.totalMinor).toBe(5000);
    expect(series.find((item) => item.key === "2026-11")?.totalMinor).toBe(0);
  });

  it("dövizli tutarı güncel kurla TL'ye çevirir", () => {
    const series = monthlySpendHistory(
      [
        sub({
          id: "usd",
          priceMinor: 2000,
          currency: "USD",
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-12-01")!,
        }),
      ],
      [],
      12,
      rates,
      now,
    );

    expect(series.find((item) => item.key === "2026-12")?.totalMinor).toBe(69040);
  });

  it("aylıktan yıllığa geçince geçmiş ayları eski döngüyle hesaplar", () => {
    const subscription = sub({
      id: "netflix",
      priceMinor: 120000,
      billingCycle: "YEARLY",
      startDate: parseIsoDateUtc("2026-01-10")!,
    });
    const history: PriceHistoryEntry[] = [
      {
        subscriptionId: "netflix",
        oldPriceMinor: 10000,
        newPriceMinor: 120000,
        oldBillingCycle: "MONTHLY",
        newBillingCycle: "YEARLY",
        changedAt: new Date("2026-06-15T00:00:00.000Z"),
      },
    ];

    const series = monthlySpendHistory(
      [subscription],
      history,
      12,
      rates,
      now,
    );

    expect(cycleAtDate(subscription, history, parseIsoDateUtc("2026-05-10")!)).toBe(
      "MONTHLY",
    );
    expect(series.find((item) => item.key === "2026-04")?.totalMinor).toBe(10000);
    expect(series.find((item) => item.key === "2026-05")?.totalMinor).toBe(10000);
    expect(series.find((item) => item.key === "2026-06")?.totalMinor).toBe(10000);
  });

  it("döngüsü olmayan eski fiyat kaydını güncel döngüyle okur", () => {
    const subscription = sub({
      id: "legacy",
      priceMinor: 10000,
      billingCycle: "MONTHLY",
      startDate: parseIsoDateUtc("2026-01-10")!,
    });
    const history: PriceHistoryEntry[] = [
      {
        subscriptionId: "legacy",
        oldPriceMinor: 8000,
        newPriceMinor: 10000,
        changedAt: new Date("2026-06-15T00:00:00.000Z"),
      },
    ];

    expect(cycleAtDate(subscription, history, parseIsoDateUtc("2026-05-10")!)).toBe(
      "MONTHLY",
    );
    const series = monthlySpendHistory(
      [subscription],
      history,
      12,
      rates,
      now,
    );
    expect(series.find((item) => item.key === "2026-05")?.totalMinor).toBe(8000);
    expect(series.find((item) => item.key === "2026-07")?.totalMinor).toBe(10000);
  });

  it("biten taksitin geçmiş aylarını korur, son taksitten sonrasını saymaz", () => {
    const series = monthlySpendHistory(
      [
        sub({
          id: "taksit",
          priceMinor: 15000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-08-10")!,
          nextRenewalDate: parseIsoDateUtc("2026-12-10")!,
          installmentCount: 4,
          installmentPaid: 4,
          installmentFinished: true,
          autoRenew: false,
          endedAt: parseIsoDateUtc("2026-12-09")!,
        }),
      ],
      [],
      12,
      rates,
      now,
    );

    expect(series.find((item) => item.key === "2026-08")?.totalMinor).toBe(15000);
    expect(series.find((item) => item.key === "2026-09")?.totalMinor).toBe(15000);
    expect(series.find((item) => item.key === "2026-10")?.totalMinor).toBe(15000);
    expect(series.find((item) => item.key === "2026-11")?.totalMinor).toBe(15000);
    expect(series.find((item) => item.key === "2026-12")?.totalMinor).toBe(0);
  });

  it("biten taksit son 3 ay raporunda geçmiş ödemeleri sıfırlamaz", () => {
    const result = periodCategorySpend(
      [
        sub({
          id: "taksit",
          priceMinor: 15000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-08-10")!,
          nextRenewalDate: parseIsoDateUtc("2026-12-10")!,
          installmentCount: 4,
          installmentPaid: 4,
          installmentFinished: true,
          autoRenew: false,
          endedAt: parseIsoDateUtc("2026-12-09")!,
        }),
      ],
      [],
      "son-3-ay",
      rates,
      now,
    );

    expect(result.total.totalMinor).toBe(30000);
  });
});

describe("shouldRecordPriceHistory", () => {
  it("yalnızca döngü değişince de geçmiş yazar", () => {
    expect(
      shouldRecordPriceHistory({
        currencyChanged: false,
        priceChanged: false,
        cycleChanged: true,
      }),
    ).toBe(true);
    expect(
      shouldRecordPriceHistory({
        currencyChanged: true,
        priceChanged: true,
        cycleChanged: false,
      }),
    ).toBe(false);
  });
});

describe("monthlySpendProjection", () => {
  it("gelecek 12 ayda yıllık ödemenin olduğu ayda tepe yapar", () => {
    const series = monthlySpendProjection(
      [
        sub({
          id: "year",
          priceMinor: 120000,
          billingCycle: "YEARLY",
          startDate: parseIsoDateUtc("2026-03-08")!,
        }),
        sub({
          id: "month",
          priceMinor: 10000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-01-08")!,
        }),
      ],
      12,
      rates,
      now,
    );

    expect(series).toHaveLength(12);
    expect(series[0]?.key).toBe("2027-01");
    const march = series.find((item) => item.key === "2027-03");
    const april = series.find((item) => item.key === "2027-04");
    expect(march?.totalMinor).toBe(130000);
    expect(april?.totalMinor).toBe(10000);
  });

  it("kalan taksit kadar gelecek ödeme gösterir", () => {
    const series = monthlySpendProjection(
      [
        sub({
          id: "taksit",
          priceMinor: 20000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-10-08")!,
          nextRenewalDate: parseIsoDateUtc("2027-01-08")!,
          installmentCount: 6,
          installmentPaid: 3,
          autoRenew: true,
        }),
      ],
      12,
      rates,
      now,
    );

    expect(series.find((item) => item.key === "2027-01")?.totalMinor).toBe(20000);
    expect(series.find((item) => item.key === "2027-02")?.totalMinor).toBe(20000);
    expect(series.find((item) => item.key === "2027-03")?.totalMinor).toBe(20000);
    expect(series.find((item) => item.key === "2027-04")?.totalMinor).toBe(0);
    expect(series.reduce((sum, item) => sum + item.totalMinor, 0)).toBe(60000);
  });
});

describe("currentMonthlyCategorySpend", () => {
  it("bu ay kategori toplamı panel aylık toplamıyla aynıdır", () => {
    const items = [
      sub({
        id: "netflix",
        priceMinor: 22999,
        billingCycle: "MONTHLY",
        startDate: parseIsoDateUtc("2026-01-01")!,
        categorySlug: "video",
      }),
      sub({
        id: "spotify",
        priceMinor: 5999,
        billingCycle: "MONTHLY",
        startDate: parseIsoDateUtc("2026-01-01")!,
        categorySlug: "muzik",
        categoryName: "Müzik",
      }),
      sub({
        id: "annual",
        priceMinor: 120000,
        billingCycle: "YEARLY",
        startDate: parseIsoDateUtc("2026-03-01")!,
        categorySlug: "video",
      }),
    ];

    const category = currentMonthlyCategorySpend(items, rates);
    const panel = monthlyTotal(items, rates);
    const categorySum = category.rows.reduce(
      (sum, row) => sum + row.amountMinor,
      0,
    );

    expect(category.total.totalMinor).toBe(panel.totalMinor);
    expect(categorySum).toBe(panel.totalMinor);
    expect(category.rows.reduce((sum, row) => sum + row.percent, 0)).toBe(100);
  });

  it("tek kategoride yüzde 100 kalır ve grafik satırı bozulmaz", () => {
    const result = currentMonthlyCategorySpend(
      [
        sub({
          id: "only",
          priceMinor: 10000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-12-01")!,
        }),
      ],
      rates,
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.percent).toBe(100);
  });

  it("50+ abonelikte kategori satırları okunaklı kalır", () => {
    const items = Array.from({ length: 54 }, (_, index) =>
      sub({
        id: `sub-${index}`,
        priceMinor: 1000,
        billingCycle: "MONTHLY",
        startDate: parseIsoDateUtc("2026-01-01")!,
        categorySlug: index % 2 === 0 ? "video" : "muzik",
        categoryName: index % 2 === 0 ? "Video" : "Müzik",
      }),
    );

    const result = currentMonthlyCategorySpend(items, rates);
    expect(result.rows.length).toBeLessThanOrEqual(9);
    expect(result.total.totalMinor).toBe(54000);
  });
});

describe("periodCategorySpend", () => {
  it("bu ay döneminde panel toplamını kullanır", () => {
    const items = [
      sub({
        id: "month",
        priceMinor: 8000,
        billingCycle: "MONTHLY",
        startDate: parseIsoDateUtc("2026-10-04")!,
      }),
    ];
    const result = periodCategorySpend(items, [], "bu-ay", rates, now);
    expect(result.total.totalMinor).toBe(8000);
  });
});

describe("monthSpendChange", () => {
  it("bu ay ile geçen ay farkını verir", () => {
    const history = monthlySpendHistory(
      [
        sub({
          id: "spotify",
          priceMinor: 6000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-11-05")!,
        }),
      ],
      [],
      2,
      rates,
      now,
    );
    const change = monthSpendChange(history);
    expect(change?.thisMonthMinor).toBe(6000);
    expect(change?.lastMonthMinor).toBe(6000);
    expect(change?.deltaMinor).toBe(0);
  });
});

describe("geçmiş yardımcıları", () => {
  it("analiz dönemini ve harcama durumunu tanır", () => {
    expect(isAnalysisPeriod("bu-ay")).toBe(true);
    expect(isAnalysisPeriod("yok")).toBe(false);
    expect(isSpendingStatus("ACTIVE")).toBe(true);
    expect(isSpendingStatus("PAUSED")).toBe(false);
  });

  it("ay anahtarını okur ve önceki ayı bulur", () => {
    expect(parseMonthKey("2026-12")).toEqual({ year: 2026, month: 12 });
    expect(parseMonthKey("2026-13")).toBeNull();
    expect(monthKeyOf(2026, 3)).toBe("2026-03");
    expect(previousMonthKey("2026-01")).toBe("2025-12");
    expect(previousMonthKey("bozuk")).toBeNull();
  });

  it("eşdeğer seri, fatura toplamı ve yıl aralığını hesaplar", () => {
    const items = [
      sub({
        id: "netflix",
        priceMinor: 12000,
        billingCycle: "MONTHLY",
        startDate: parseIsoDateUtc("2026-01-10")!,
      }),
    ];
    const series = monthlyEquivalentSeries(items, [], 2, rates, now);
    expect(series).toHaveLength(2);
    expect(series.at(-1)?.totalMinor).toBe(12000);
    expect(historyMissingRate(series)).toBe(false);

    const billed = billedSpendInRange(
      items,
      [],
      parseIsoDateUtc("2026-12-01")!,
      parseIsoDateUtc("2026-12-31")!,
      rates,
    );
    expect(billed.totalMinor).toBeGreaterThanOrEqual(0);
    expect(billedSpendBySubscription(items, [], parseIsoDateUtc("2026-12-01")!, parseIsoDateUtc("2026-12-31")!, rates)[0]?.id).toBe("netflix");

    const range = yearDateRange(2026, now);
    expect(range.from.toISOString().startsWith("2026-01-01")).toBe(true);
    expect(monthHasSpendData(items, 2026, 12, now)).toBe(true);
  });

  it("kur yoksa eksik kur bildirir", () => {
    const series = monthlyEquivalentSeries(
      [
        sub({
          id: "usd",
          priceMinor: 2000,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-01-10")!,
          currency: "USD",
        }),
      ],
      [],
      1,
      { USD: null, EUR: null },
      now,
    );
    expect(historyMissingRate(series)).toBe(true);
  });
});

describe("hasPastSpendHistory", () => {
  it("bu ay başlayan yeni kullanıcıda geçmiş yok sayılır", () => {
    expect(
      hasPastSpendHistory(
        [
          sub({
            id: "new",
            priceMinor: 1000,
            billingCycle: "MONTHLY",
            startDate: parseIsoDateUtc("2026-12-02")!,
          }),
        ],
        now,
      ),
    ).toBe(false);
  });

  it("önceki ay başlayan kayıtta geçmiş vardır", () => {
    expect(
      hasPastSpendHistory(
        [
          sub({
            id: "old",
            priceMinor: 1000,
            billingCycle: "MONTHLY",
            startDate: parseIsoDateUtc("2026-11-02")!,
          }),
        ],
        now,
      ),
    ).toBe(true);
  });
});
