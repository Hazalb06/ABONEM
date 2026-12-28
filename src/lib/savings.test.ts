import { describe, expect, it } from "vitest";

import { perPersonShareMinor, yearlyMonthlySavings } from "@/lib/savings";

const plans = [
  {
    name: "Bireysel",
    priceMinor: 5999,
    currency: "TRY",
    billingCycle: "MONTHLY" as const,
    checkedAt: "2026-12-01",
  },
  {
    name: "Bireysel yıllık",
    priceMinor: 59990,
    currency: "TRY",
    billingCycle: "YEARLY" as const,
    checkedAt: "2026-12-01",
  },
  {
    name: "Bilinmeyen yıllık",
    priceMinor: 1000,
    currency: "TRY",
    billingCycle: "YEARLY" as const,
    checkedAt: null,
  },
];

describe("yearlyMonthlySavings", () => {
  it("bilinen yıllık fiyatla tasarrufu hesaplar", () => {
    const result = yearlyMonthlySavings({
      planName: "Bireysel",
      priceMinor: 5999,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans,
    });
    expect(result?.saveMinor).toBe(5999 * 12 - 59990);
    expect(result?.direction).toBe("switch-yearly");
  });

  it("doğrulanmamış fiyatı kullanmaz", () => {
    const result = yearlyMonthlySavings({
      planName: "Bireysel",
      priceMinor: 5999,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: plans.filter((plan) => plan.billingCycle !== "YEARLY" || !plan.checkedAt),
    });
    expect(result).toBeNull();
  });

  it("0 ₺ tasarruf hesabını bozmaz", () => {
    expect(
      yearlyMonthlySavings({
        planName: "Bireysel",
        priceMinor: 0,
        currency: "TRY",
        billingCycle: "MONTHLY",
        plans,
      }),
    ).toBeNull();
    expect(perPersonShareMinor(0, 2)).toBe(0);
  });

  it("Premium ile Premium Öğrenci planını eşleştirmez", () => {
    const result = yearlyMonthlySavings({
      planName: "Premium",
      priceMinor: 10000,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: [
        {
          name: "Premium",
          priceMinor: 10000,
          currency: "TRY",
          billingCycle: "MONTHLY",
          checkedAt: "2026-12-01",
        },
        {
          name: "Premium Öğrenci",
          priceMinor: 5000,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
      ],
    });
    expect(result).toBeNull();
  });

  it("adı ilgisiz tek yıllık planı seçmez", () => {
    const result = yearlyMonthlySavings({
      planName: "Premium",
      priceMinor: 10000,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: [
        {
          name: "Aile",
          priceMinor: 20000,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
      ],
    });
    expect(result).toBeNull();
  });

  it("aynı planın yıllık hâlini dönem eki dışında eşleştirir", () => {
    const result = yearlyMonthlySavings({
      planName: "Premium",
      priceMinor: 10000,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: [
        {
          name: "Premium yıllık",
          priceMinor: 100000,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
        {
          name: "Premium Öğrenci yıllık",
          priceMinor: 50000,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
      ],
    });
    expect(result?.yearlyPlanName).toBe("Premium yıllık");
    expect(result?.saveMinor).toBe(10000 * 12 - 100000);
  });

  it("yalnızca Aylık ve Yıllık adlı aynı planı eşleştirir", () => {
    const result = yearlyMonthlySavings({
      planName: "Aylık",
      priceMinor: 9990,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: [
        {
          name: "Yıllık",
          priceMinor: 69900,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
      ],
    });
    expect(result?.saveMinor).toBe(9990 * 12 - 69900);
  });

  it("aile planını bireysel yıllık planla eşleştirmez", () => {
    const result = yearlyMonthlySavings({
      planName: "Aile",
      priceMinor: 23999,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: [
        {
          name: "Bireysel yıllık",
          priceMinor: 119999,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
        {
          name: "Aile yıllık",
          priceMinor: 199999,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
      ],
    });
    expect(result?.yearlyPlanName).toBe("Aile yıllık");
  });

  it("aynı ada inen birden fazla yıllık plan varsa tasarruf göstermez", () => {
    const result = yearlyMonthlySavings({
      planName: "Premium",
      priceMinor: 10000,
      currency: "TRY",
      billingCycle: "MONTHLY",
      plans: [
        {
          name: "Premium yıllık",
          priceMinor: 100000,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
        {
          name: "Premium Yıllık",
          priceMinor: 90000,
          currency: "TRY",
          billingCycle: "YEARLY",
          checkedAt: "2026-12-01",
        },
      ],
    });
    expect(result).toBeNull();
  });
});

describe("perPersonShareMinor", () => {
  it("kişi başı tutarı kuruş tamsayısıyla böler", () => {
    expect(perPersonShareMinor(10000, 3)).toBe(3333);
  });
});
