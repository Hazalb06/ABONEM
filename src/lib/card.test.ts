import { describe, expect, it } from "vitest";

import {
  cardExpiryState,
  cardWriteSchema,
  looksLikeSensitivePayment,
  parseExpiryMonth,
} from "@/lib/card";

describe("kart doğrulama", () => {
  it("kart adını kabul eder", () => {
    const result = cardWriteSchema.safeParse({
      name: "Maaş kartım",
      expiryMonth: "2027-08",
    });
    expect(result.success).toBe(true);
  });

  it("boşluklu ve tireli kart numarasını reddeder", () => {
    expect(looksLikeSensitivePayment("4111 1111 1111 1111")).toBe(true);
    expect(looksLikeSensitivePayment("4111-1111-1111-1111")).toBe(true);
    expect(
      cardWriteSchema.safeParse({
        name: "4111 1111 1111 1111",
        expiryMonth: "08.2027",
      }).success,
    ).toBe(false);
  });

  it("IBAN ve CVV benzeri girişi reddeder", () => {
    expect(looksLikeSensitivePayment("TR330006100519786457841326")).toBe(true);
    expect(looksLikeSensitivePayment("123")).toBe(true);
    expect(
      cardWriteSchema.safeParse({
        name: "CVV 123",
        expiryMonth: "2027-08",
      }).success,
    ).toBe(false);
  });

  it("son kullanma ayını okur", () => {
    expect(parseExpiryMonth("08.2027")).toBe("2027-08");
    expect(parseExpiryMonth("2027-13")).toBeNull();
  });

  it("geçmiş ayı dolmuş, yakın ayı yaklaşıyor sayar", () => {
    const now = new Date("2026-12-28T12:00:00.000Z");
    expect(cardExpiryState("2026-11", now)).toBe("expired");
    expect(cardExpiryState("2027-01", now)).toBe("soon");
    expect(cardExpiryState("2027-08", now)).toBe("ok");
  });
});
