import { describe, expect, it } from "vitest";

import { parseIsoDateUtc, type FxRates } from "@/lib/calc";
import {
  budgetLevel,
  budgetOverageMinor,
  budgetProgress,
  dashboardMonthlyTotal,
  dashboardYearlyTotal,
  endingTrials,
  remainingThisMonth,
  topExpensive,
  trialMonthlyTotal,
  unusedSubscriptions,
  upcomingPayments,
  type DashboardCalcItem,
} from "@/lib/dashboard";

const rates: FxRates = {
  USD: "34.52",
  EUR: "37.10",
};

const emptyRates: FxRates = {
  USD: null,
  EUR: null,
};

const now = new Date("2026-12-22T12:00:00.000Z");

function item(
  overrides: Partial<DashboardCalcItem> &
    Pick<DashboardCalcItem, "id" | "priceMinor" | "currency" | "billingCycle">,
): DashboardCalcItem {
  return {
    status: "ACTIVE",
    nextRenewalDate: parseIsoDateUtc("2026-12-25")!,
    trialEndsAt: null,
    lastUsedAt: null,
    ...overrides,
  };
}

const fiveSamples: DashboardCalcItem[] = [
  item({
    id: "netflix",
    priceMinor: 22999,
    currency: "TRY",
    billingCycle: "MONTHLY",
  }),
  item({
    id: "spotify",
    priceMinor: 5999,
    currency: "TRY",
    billingCycle: "MONTHLY",
  }),
  item({
    id: "chatgpt",
    priceMinor: 2000,
    currency: "USD",
    billingCycle: "MONTHLY",
  }),
  item({
    id: "icloud",
    priceMinor: 999,
    currency: "TRY",
    billingCycle: "MONTHLY",
  }),
  item({
    id: "annual",
    priceMinor: 120000,
    currency: "TRY",
    billingCycle: "YEARLY",
  }),
];

describe("dashboardMonthlyTotal", () => {
  it("5 örnek aboneliğin aylık TL toplamını elle hesapla aynı verir", () => {
    const result = dashboardMonthlyTotal(fiveSamples, rates);
    expect(result.missingRate).toBe(false);
    expect(result.totalMinor).toBe(22999 + 5999 + 69040 + 999 + 10000);
  });

  it("yalnızca dövizli abonelikte TL toplamını kurla hesaplar", () => {
    const result = dashboardMonthlyTotal(
      [
        item({
          id: "usd",
          priceMinor: 2000,
          currency: "USD",
          billingCycle: "MONTHLY",
        }),
      ],
      rates,
    );
    expect(result).toEqual({ totalMinor: 69040, missingRate: false });
  });

  it("tüm abonelikler iptalse toplam 0 olur", () => {
    const cancelled = fiveSamples.map((entry) => ({
      ...entry,
      status: "CANCELLED" as const,
    }));
    expect(dashboardMonthlyTotal(cancelled, rates)).toEqual({
      totalMinor: 0,
      missingRate: false,
    });
  });

  it("kur yoksa dövizli tutarı atlar", () => {
    const result = dashboardMonthlyTotal(
      [
        item({
          id: "usd",
          priceMinor: 2000,
          currency: "USD",
          billingCycle: "MONTHLY",
        }),
      ],
      emptyRates,
    );
    expect(result).toEqual({ totalMinor: 0, missingRate: true });
  });
});

describe("ücretsiz denemeler", () => {
  it("toplama girmez, ayrı hesaplanır", () => {
    const trial = item({
      id: "trial",
      priceMinor: 10000,
      currency: "TRY",
      billingCycle: "MONTHLY",
      status: "TRIAL",
      trialEndsAt: parseIsoDateUtc("2026-12-25")!,
    });
    const paid = item({
      id: "paid",
      priceMinor: 5000,
      currency: "TRY",
      billingCycle: "MONTHLY",
    });
    expect(dashboardMonthlyTotal([trial, paid], rates).totalMinor).toBe(5000);
    expect(dashboardYearlyTotal([trial, paid], rates).totalMinor).toBe(60000);
    expect(trialMonthlyTotal([trial, paid], rates)).toEqual({
      totalMinor: 10000,
      missingRate: false,
      count: 1,
    });
    expect(topExpensive([trial, paid], rates).map((row) => row.id)).toEqual([
      "paid",
    ]);
  });
});

describe("dashboardYearlyTotal", () => {
  it("yıllık projeksiyonu aylık eşdeğerin 12 katı olarak toplar", () => {
    const result = dashboardYearlyTotal(
      [
        item({
          id: "month",
          priceMinor: 10000,
          currency: "TRY",
          billingCycle: "MONTHLY",
        }),
      ],
      rates,
    );
    expect(result.totalMinor).toBe(120000);
  });
});

describe("remainingThisMonth", () => {
  it("bu ay içindeki kalan ödemeleri toplar", () => {
    const result = remainingThisMonth(
      [
        item({
          id: "soon",
          priceMinor: 10000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          nextRenewalDate: parseIsoDateUtc("2026-12-25")!,
        }),
        item({
          id: "later",
          priceMinor: 5000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          nextRenewalDate: parseIsoDateUtc("2027-01-05")!,
        }),
      ],
      rates,
      now,
    );
    expect(result.totalMinor).toBe(10000);
  });

  it("haftalık abonelikte ay sonuna kadar birden fazla ödemeyi sayar", () => {
    const result = remainingThisMonth(
      [
        item({
          id: "week",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "WEEKLY",
          nextRenewalDate: parseIsoDateUtc("2026-12-23")!,
        }),
      ],
      rates,
      now,
    );
    expect(result.totalMinor).toBe(2000);
  });
});

describe("upcomingPayments", () => {
  it("7 gün içindeki ödemeleri tarihe göre sıralar", () => {
    const result = upcomingPayments(
      [
        item({
          id: "later",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          nextRenewalDate: parseIsoDateUtc("2026-12-28")!,
        }),
        item({
          id: "soon",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          nextRenewalDate: parseIsoDateUtc("2026-12-23")!,
        }),
        item({
          id: "far",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          nextRenewalDate: parseIsoDateUtc("2027-01-10")!,
        }),
      ],
      now,
    );
    expect(result.map((entry) => entry.id)).toEqual(["soon", "later"]);
  });
});

describe("endingTrials", () => {
  it("3 gün içinde biten denemeleri seçer", () => {
    const result = endingTrials(
      [
        item({
          id: "trial",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          status: "TRIAL",
          trialEndsAt: parseIsoDateUtc("2026-12-24")!,
        }),
        item({
          id: "later-trial",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          status: "TRIAL",
          trialEndsAt: parseIsoDateUtc("2026-12-30")!,
        }),
      ],
      now,
    );
    expect(result.map((entry) => entry.id)).toEqual(["trial"]);
  });
});

describe("unusedSubscriptions", () => {
  it("kullanım kaydı yoksa listelemez", () => {
    expect(unusedSubscriptions(fiveSamples, now)).toEqual([]);
  });

  it("30 gündür kullanılmayanı seçer", () => {
    const result = unusedSubscriptions(
      [
        item({
          id: "old",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          lastUsedAt: parseIsoDateUtc("2026-11-20")!,
        }),
      ],
      now,
    );
    expect(result.map((entry) => entry.id)).toEqual(["old"]);
  });

  it("hiç kullanılmadığını söyleyen tahmini seçer", () => {
    const result = unusedSubscriptions(
      [
        item({
          id: "never",
          priceMinor: 1000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          frequency: "NEVER",
        }),
      ],
      now,
    );
    expect(result.map((entry) => entry.id)).toEqual(["never"]);
  });
});

describe("topExpensive", () => {
  it("aylık TL tutarına göre en fazla 5 kayıt döner", () => {
    const result = topExpensive(fiveSamples, rates);
    expect(result).toHaveLength(5);
    expect(result[0]?.id).toBe("chatgpt");
    expect(result[0]?.monthlyBaseMinor).toBe(69040);
  });
});

describe("budgetProgress", () => {
  it("bütçe oranını yüzde olarak hesaplar", () => {
    expect(budgetProgress(50000, 100000)).toEqual({
      ratio: 0.5,
      percent: 50,
      barPercent: 50,
    });
  });

  it("bütçe aşılınca çubuğu 100 ile sınırlar", () => {
    expect(budgetProgress(150000, 100000).barPercent).toBe(100);
    expect(budgetProgress(150000, 100000).percent).toBe(150);
  });

  it("eşiklerde warning ve danger verir, 0 bütçede kapanır", () => {
    expect(budgetLevel(79000, 100000)).toBe("ok");
    expect(budgetLevel(80000, 100000)).toBe("warning");
    expect(budgetLevel(100000, 100000)).toBe("danger");
    expect(budgetLevel(50000, 0)).toBe("off");
    expect(budgetLevel(50000, null)).toBe("off");
    expect(budgetOverageMinor(120000, 100000)).toBe(20000);
    expect(budgetOverageMinor(120000, 0)).toBe(0);
  });
});
