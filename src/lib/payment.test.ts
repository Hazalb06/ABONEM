import { describe, expect, it } from "vitest";

import {
  countsTowardSpend,
  installmentProgressLabel,
  isInstallmentFinished,
  isValidInstallmentCount,
  installmentPaidAfterAdvance,
  remainingInstallmentPayments,
  resolveMonthAmount,
  tracksUsage,
} from "@/lib/payment";
import { parseIsoDateUtc } from "@/lib/calc";

describe("değişen tutar", () => {
  const amounts = [
    { monthKey: "2026-10", amountMinor: 80_00 },
    { monthKey: "2026-11", amountMinor: 95_00 },
  ];

  it("geçmiş ayın kayıtlı tutarını korur", () => {
    expect(
      resolveMonthAmount({
        amountKind: "VARIABLE",
        priceMinor: 120_00,
        monthlyAmounts: amounts,
        monthKey: "2026-10",
      }),
    ).toEqual({ amountMinor: 80_00, estimated: false });
  });

  it("bu ay girilmediyse son tutarı tahmini gösterir", () => {
    expect(
      resolveMonthAmount({
        amountKind: "VARIABLE",
        priceMinor: 120_00,
        monthlyAmounts: amounts,
        monthKey: "2026-12",
      }),
    ).toEqual({ amountMinor: 95_00, estimated: true });
  });

  it("sabit tutarda tahmin yoktur", () => {
    expect(
      resolveMonthAmount({
        amountKind: "FIXED",
        priceMinor: 229_99,
        monthlyAmounts: amounts,
        monthKey: "2026-12",
      }),
    ).toEqual({ amountMinor: 229_99, estimated: false });
  });
});

describe("taksit", () => {
  it("3/12 ilerlemesini yazar", () => {
    expect(
      installmentProgressLabel({ installmentCount: 12, installmentPaid: 2 }),
    ).toBe("3/12");
  });

  it("son taksitten sonra bitmiş sayılır", () => {
    expect(
      isInstallmentFinished({ installmentCount: 12, installmentPaid: 12 }),
    ).toBe(true);
    expect(
      remainingInstallmentPayments({
        installmentCount: 12,
        installmentPaid: 12,
      }),
    ).toBe(0);
    expect(
      countsTowardSpend({
        status: "ACTIVE",
        installmentCount: 12,
        installmentPaid: 12,
      }),
    ).toBe(false);
  });

  it("0 ve negatif taksit sayısını geçersiz sayar", () => {
    expect(isValidInstallmentCount(0)).toBe(false);
    expect(isValidInstallmentCount(-3)).toBe(false);
    expect(isValidInstallmentCount(12)).toBe(true);
    expect(isValidInstallmentCount(null)).toBe(true);
  });

  it("tarih birden çok dönem ilerleyince ödenen taksiti o kadar artırır", () => {
    const nextPaid = installmentPaidAfterAdvance({
      installmentCount: 12,
      installmentPaid: 2,
      previousRenewalDate: parseIsoDateUtc("2026-09-05")!,
      nextRenewalDate: parseIsoDateUtc("2026-12-05")!,
      billingCycle: "MONTHLY",
      anchorDay: 5,
    });
    expect(nextPaid).toBe(5);
  });

  it("ödenen taksiti taksit sayısını aşırmaz", () => {
    const nextPaid = installmentPaidAfterAdvance({
      installmentCount: 4,
      installmentPaid: 2,
      previousRenewalDate: parseIsoDateUtc("2026-09-05")!,
      nextRenewalDate: parseIsoDateUtc("2026-12-05")!,
      billingCycle: "MONTHLY",
      anchorDay: 5,
    });
    expect(nextPaid).toBe(4);
  });

  it("görev iki kez çalışınca ödenen taksiti ikinci kez artırmaz", () => {
    const first = installmentPaidAfterAdvance({
      installmentCount: 12,
      installmentPaid: 2,
      previousRenewalDate: parseIsoDateUtc("2026-09-05")!,
      nextRenewalDate: parseIsoDateUtc("2026-12-05")!,
      billingCycle: "MONTHLY",
      anchorDay: 5,
    });
    const second = installmentPaidAfterAdvance({
      installmentCount: 12,
      installmentPaid: first,
      previousRenewalDate: parseIsoDateUtc("2026-12-05")!,
      nextRenewalDate: parseIsoDateUtc("2026-12-05")!,
      billingCycle: "MONTHLY",
      anchorDay: 5,
    });
    expect(first).toBe(5);
    expect(second).toBe(5);
  });
});

describe("zorunlu ödeme", () => {
  it("kullanım sorusunun dışında kalır", () => {
    expect(tracksUsage({ isMandatory: true })).toBe(false);
    expect(tracksUsage({ isMandatory: false })).toBe(true);
  });
});
