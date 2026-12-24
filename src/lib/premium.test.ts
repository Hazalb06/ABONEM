import { describe, expect, it } from "vitest";

import {
  billingStartForPurchase,
  canAddCountedSubscription,
  canStartPaidCheckout,
  countsTowardFreeLimit,
  featureAllowed,
  FREE_SUBSCRIPTION_LIMIT,
  iyzicoAmountToMinor,
  isAllowedPaymentPageUrl,
  isPaidPremiumActive,
  isPremiumActive,
  isVerifiedStudentEmail,
  minorToIyzicoAmount,
  paidPeriodEndAfterPurchase,
  periodEndFor,
  premiumPriceMinor,
  resolveIyzicoBaseUrl,
  shouldExpirePlan,
  trialEndFrom,
} from "@/lib/premium";

describe("premium fiyat", () => {
  it("aylık 49,99 ve yıllık 499,99 kuruştur", () => {
    expect(premiumPriceMinor("MONTHLY", false)).toBe(4999);
    expect(premiumPriceMinor("YEARLY", false)).toBe(49999);
  });

  it("öğrenci indirimi yüzde 50 yuvarlanır", () => {
    expect(premiumPriceMinor("MONTHLY", true)).toBe(2500);
    expect(premiumPriceMinor("YEARLY", true)).toBe(25000);
  });

  it("iyzico tutarını kuruşa çevirir", () => {
    expect(minorToIyzicoAmount(4999)).toBe("49.99");
    expect(iyzicoAmountToMinor("49.99")).toBe(4999);
    expect(iyzicoAmountToMinor(49.99)).toBe(4999);
    expect(iyzicoAmountToMinor("49.9")).toBe(4990);
  });
});

describe("öğrenci e-postası", () => {
  it("yalnızca doğrulanmış .edu.tr adresine indirim verir", () => {
    expect(isVerifiedStudentEmail("ogrenci@okul.edu.tr", true)).toBe(true);
    expect(isVerifiedStudentEmail("Ogrenci@Okul.EDU.TR", true)).toBe(true);
    expect(isVerifiedStudentEmail("ogrenci@okul.edu.tr", false)).toBe(false);
    expect(isVerifiedStudentEmail("ogrenci@gmail.com", true)).toBe(false);
  });
});

describe("plan süresi", () => {
  const now = new Date("2026-12-24T00:00:00.000Z");

  it("süre bitince Premium kapanır", () => {
    const active = {
      plan: "PREMIUM" as const,
      status: "ACTIVE" as const,
      currentPeriodEnd: new Date("2026-12-25T00:00:00.000Z"),
    };
    const expired = {
      plan: "PREMIUM" as const,
      status: "ACTIVE" as const,
      currentPeriodEnd: new Date("2026-12-24T00:00:00.000Z"),
    };

    expect(isPremiumActive(active, now)).toBe(true);
    expect(featureAllowed(active, "shared", now)).toBe(true);
    expect(isPremiumActive(expired, now)).toBe(false);
    expect(shouldExpirePlan(expired, now)).toBe(true);
    expect(featureAllowed(expired, "budget_alerts", now)).toBe(false);
  });

  it("deneme 7 gün sürer", () => {
    expect(trialEndFrom(now).toISOString()).toBe("2026-12-31T00:00:00.000Z");
    expect(periodEndFor("MONTHLY", now).toISOString()).toBe(
      "2027-01-24T00:00:00.000Z",
    );
    expect(periodEndFor("YEARLY", now).toISOString()).toBe(
      "2027-12-24T00:00:00.000Z",
    );
  });
});

describe("ödeme sayfası", () => {
  it("yalnızca iyzico https adresine izin verir", () => {
    expect(
      isAllowedPaymentPageUrl(
        "https://sandbox-api.iyzipay.com/checkoutform/abc",
      ),
    ).toBe(true);
    expect(isAllowedPaymentPageUrl("https://evil.example/pay")).toBe(false);
    expect(
      isAllowedPaymentPageUrl("http://sandbox-api.iyzipay.com/checkoutform/abc"),
    ).toBe(false);
  });
});

describe("ücretsiz abonelik sınırı", () => {
  it("sınır 5'tir ve iptal edilenler sayılmaz", () => {
    expect(FREE_SUBSCRIPTION_LIMIT).toBe(5);
    expect(countsTowardFreeLimit("ACTIVE")).toBe(true);
    expect(countsTowardFreeLimit("TRIAL")).toBe(true);
    expect(countsTowardFreeLimit("PAUSED")).toBe(true);
    expect(countsTowardFreeLimit("CANCELLED")).toBe(false);
  });

  it("5 kayıttan sonra yenisini ve yeniden açmayı keser", () => {
    expect(
      canAddCountedSubscription({ premiumActive: false, countedCount: 4 }),
    ).toBe(true);
    expect(
      canAddCountedSubscription({ premiumActive: false, countedCount: 5 }),
    ).toBe(false);
    expect(
      canAddCountedSubscription({ premiumActive: false, countedCount: 6 }),
    ).toBe(false);
    expect(
      canAddCountedSubscription({ premiumActive: true, countedCount: 12 }),
    ).toBe(true);
  });

  it("kilit altında iki eşzamanlı ekleme sınırı aşamaz", async () => {
    let counted = 4;
    let chain = Promise.resolve();

    async function tryAdd(): Promise<boolean> {
      const run = chain.then(() => {
        if (
          !canAddCountedSubscription({
            premiumActive: false,
            countedCount: counted,
          })
        ) {
          return false;
        }
        counted += 1;
        return true;
      });
      chain = run.then(
        () => undefined,
        () => undefined,
      );
      return run;
    }

    const results = await Promise.all([tryAdd(), tryAdd()]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(counted).toBe(5);
  });
});

describe("deneme sırasında satın alma", () => {
  const now = new Date("2026-12-24T00:00:00.000Z");
  const trial = {
    plan: "PREMIUM" as const,
    status: "TRIALING" as const,
    currentPeriodEnd: new Date("2026-12-28T00:00:00.000Z"),
    provider: "trial",
  };
  const paid = {
    plan: "PREMIUM" as const,
    status: "ACTIVE" as const,
    currentPeriodEnd: new Date("2027-01-24T00:00:00.000Z"),
    provider: "iyzico",
  };

  it("deneme kullanıcısı ödeme başlatabilir, kalan günler eklenir", () => {
    expect(canStartPaidCheckout(trial, now)).toBe(true);
    expect(isPaidPremiumActive(trial, now)).toBe(false);
    expect(billingStartForPurchase(trial, now).toISOString()).toBe(
      "2026-12-28T00:00:00.000Z",
    );
    expect(paidPeriodEndAfterPurchase("MONTHLY", trial, now).toISOString()).toBe(
      "2027-01-28T00:00:00.000Z",
    );
  });

  it("ücretli Premium sürerken ikinci ödeme başlamaz", () => {
    expect(isPaidPremiumActive(paid, now)).toBe(true);
    expect(canStartPaidCheckout(paid, now)).toBe(false);
    expect(
      canStartPaidCheckout(
        {
          plan: "FREE",
          status: "ACTIVE",
          currentPeriodEnd: null,
        },
        now,
      ),
    ).toBe(true);
  });
});

describe("iyzico taban adresi", () => {
  it("yalnızca sandbox adresine izin verir", () => {
    expect(resolveIyzicoBaseUrl(undefined)).toBe(
      "https://sandbox-api.iyzipay.com",
    );
    expect(resolveIyzicoBaseUrl("")).toBe("https://sandbox-api.iyzipay.com");
    expect(resolveIyzicoBaseUrl("https://sandbox-api.iyzipay.com/")).toBe(
      "https://sandbox-api.iyzipay.com",
    );
    expect(resolveIyzicoBaseUrl("https://api.iyzipay.com")).toBeNull();
    expect(resolveIyzicoBaseUrl("http://sandbox-api.iyzipay.com")).toBeNull();
    expect(resolveIyzicoBaseUrl("https://evil.example")).toBeNull();
  });
});
