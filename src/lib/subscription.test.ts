import { describe, expect, it } from "vitest";

import { PRICE_MINOR_MAX } from "@/lib/money";
import {
  looksLikePaymentCard,
  parsePriceInput,
  subscriptionNameKey,
  subscriptionWriteSchema,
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
});

describe("looksLikePaymentCard", () => {
  it("etiketi kart sanmaz", () => {
    expect(looksLikePaymentCard("Kredi kartı")).toBe(false);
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
