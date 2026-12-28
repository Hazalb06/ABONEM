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
});

describe("perPersonShareMinor", () => {
  it("kişi başı tutarı kuruş tamsayısıyla böler", () => {
    expect(perPersonShareMinor(10000, 3)).toBe(3333);
  });
});
