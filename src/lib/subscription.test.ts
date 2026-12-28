import { describe, expect, it } from "vitest";

import { PRICE_MINOR_MAX } from "@/lib/money";
import {
  looksLikePaymentCard,
  parsePriceInput,
  subscriptionNameKey,
  subscriptionWriteSchema,
  visibleCatalogPlans,
  orderedCatalogPlans,
  directAmountPlan,
  isClosedPlanSelection,
} from "@/lib/subscription";

const valid = {
  serviceId: "svc_netflix",
  customName: null,
  planName: "Standart",
  priceMinor: 22999,
  currency: "TRY" as const,
  billingCycle: "MONTHLY" as const,
  categoryId: null,
  startDate: "2026-01-31",
  nextRenewalDate: "",
  autoRenew: true,
  paymentLabel: "Kredi kartı",
  isTrial: false,
  trialEndsAt: "",
};

describe("subscriptionWriteSchema", () => {
  it("taksit sayısı 0 veya negatifse reddeder", () => {
    expect(
      subscriptionWriteSchema.safeParse({ ...valid, installmentCount: 0 })
        .success,
    ).toBe(false);
    expect(
      subscriptionWriteSchema.safeParse({ ...valid, installmentCount: -2 })
        .success,
    ).toBe(false);
    expect(
      subscriptionWriteSchema.safeParse({ ...valid, installmentCount: 12 })
        .success,
    ).toBe(true);
  });

  it("ücretsiz planı kabul eder", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      priceMinor: 0,
    });
    expect(result.success).toBe(true);
  });

  it("negatif tutarı reddeder", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      priceMinor: -1,
    });
    expect(result.success).toBe(false);
  });

  it("üst sınırı aşan tutarı reddeder", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      priceMinor: PRICE_MINOR_MAX + 1,
    });
    expect(result.success).toBe(false);
  });

  it("100 karakterden uzun adı reddeder", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      serviceId: null,
      customName: "A".repeat(101),
      categoryId: "cat_diger",
      planName: "Özel",
    });
    expect(result.success).toBe(false);
  });

  it("kart numarasına benzeyen ödeme etiketini reddeder", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      paymentLabel: "4111 1111 1111 1111",
    });
    expect(result.success).toBe(false);
  });

  it("notu kırpar, yoksa boş bırakır", () => {
    const parse = (notes?: string) =>
      subscriptionWriteSchema.safeParse({ ...valid, notes }).data?.notes;
    expect(parse("  kardeşimle ortak ")).toBe("kardeşimle ortak");
    expect(parse()).toBe("");
  });

  it("uzun notu ve nottaki kart numarasını reddeder", () => {
    for (const notes of ["a".repeat(501), "kart 4111 1111 1111 1111"]) {
      const result = subscriptionWriteSchema.safeParse({ ...valid, notes });
      expect(result.success).toBe(false);
    }
  });

  it("frangı kabul eder", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      currency: "CHF",
    });
    expect(result.success).toBe(true);
  });

  it("özel abonelikte kategori ister", () => {
    const result = subscriptionWriteSchema.safeParse({
      ...valid,
      serviceId: null,
      customName: "Spor salonu",
      categoryId: null,
    });
    expect(result.success).toBe(false);
  });
});

describe("parsePriceInput", () => {
  it("sıfır tutarı kabul eder", () => {
    expect(parsePriceInput("0")).toBe(0);
    expect(parsePriceInput("0,00")).toBe(0);
  });

  it("virgüllü ve noktalı kuruşu aynı okur", () => {
    expect(parsePriceInput("15,90")).toBe(1590);
    expect(parsePriceInput("15.90")).toBe(1590);
    expect(parsePriceInput("1.500")).toBe(150000);
    expect(parsePriceInput("1.500,00")).toBe(150000);
    expect(parsePriceInput("1,500.00")).toBe(150000);
  });
});

describe("looksLikePaymentCard", () => {
  it("etiketi kart sanmaz", () => {
    expect(looksLikePaymentCard("Kredi kartı")).toBe(false);
  });

  it("boşluklu ve tireli kart numarasını tanır", () => {
    expect(looksLikePaymentCard("4111 1111 1111 1111")).toBe(true);
    expect(looksLikePaymentCard("4111-1111-1111-1111")).toBe(true);
  });
});

describe("subscriptionNameKey", () => {
  it("aynı adın farklı yazımlarını eşler", () => {
    const key = subscriptionNameKey("Spotify");
    expect(subscriptionNameKey("  spotify ")).toBe(key);
    expect(subscriptionNameKey("SPOTİFY")).toBe(key);
    expect(subscriptionNameKey("YouTube Premium")).toBe(
      subscriptionNameKey("youtube-premium"),
    );
  });

  it("farklı servisleri ayırır", () => {
    expect(subscriptionNameKey("Apple Music")).not.toBe(
      subscriptionNameKey("Apple TV"),
    );
    expect(subscriptionNameKey("★")).not.toBe(subscriptionNameKey("♥"));
  });
});

describe("visibleCatalogPlans", () => {
  const plans = [
    { name: "Bireysel", isStudent: false },
    { name: "Öğrenci", isStudent: true },
  ];

  it("öğrenci planını yalnızca öğrenciye gösterir", () => {
    expect(visibleCatalogPlans(plans, false).map((plan) => plan.name)).toEqual([
      "Bireysel",
    ]);
    expect(visibleCatalogPlans(plans, true)).toHaveLength(2);
  });

  it("ekleme ekranında öğrenci planını herkese gösterir, öğrencide üste alır", () => {
    expect(
      orderedCatalogPlans([...plans].reverse(), false).map((plan) => plan.name),
    ).toEqual(["Bireysel", "Öğrenci"]);
    expect(orderedCatalogPlans(plans, true).map((plan) => plan.name)).toEqual([
      "Öğrenci",
      "Bireysel",
    ]);
  });
});

describe("katalog plan seçimi", () => {
  const open = { name: "Aylık", isClosed: false };
  const closed = { name: "Yıllık", isClosed: true };

  it("kapalı planı ve tamamen kapalı servisi reddeder", () => {
    expect(isClosedPlanSelection([open, closed], "Yıllık")).toBe(true);
    expect(isClosedPlanSelection([open, closed], "Aylık")).toBe(false);
    expect(isClosedPlanSelection([open, closed], "Kendi planım")).toBe(false);
    expect(isClosedPlanSelection([closed], "Kendi planım")).toBe(true);
    expect(isClosedPlanSelection([], "Aylık")).toBe(false);
  });

  const unpriced = { name: "Aylık", isStudent: false, checkedAt: null };
  const student = { name: "Öğrenci", isStudent: true, checkedAt: null };
  const priced = { ...unpriced, checkedAt: "2026-12-29" };

  it("kişiye göre değişen ödemede plan seçimini atlar", () => {
    const service = { directAmount: true, plans: [unpriced, student] };
    expect(directAmountPlan(service, false)?.name).toBe("Aylık");
    expect(directAmountPlan(service, true)?.name).toBe("Öğrenci");
  });

  it("fiyatı bilinmeyen tek planda doğrudan tutara geçer", () => {
    expect(
      directAmountPlan({ directAmount: false, plans: [unpriced] }, false),
    ).toBe(unpriced);
    expect(
      directAmountPlan({ directAmount: false, plans: [priced] }, false),
    ).toBeNull();
    expect(
      directAmountPlan(
        { directAmount: false, plans: [unpriced, student] },
        false,
      ),
    ).toBeNull();
    expect(
      directAmountPlan({ directAmount: true, plans: [] }, false),
    ).toBeNull();
  });
});
