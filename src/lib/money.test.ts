import { describe, expect, it } from "vitest";

import { PRICE_MINOR_MAX, priceMinorSchema } from "@/lib/money";

describe("priceMinorSchema", () => {
  it("sıfır ve geçerli kuruş tutarını kabul eder", () => {
    expect(priceMinorSchema.parse(0)).toBe(0);
    expect(priceMinorSchema.parse(124990)).toBe(124990);
    expect(priceMinorSchema.parse(PRICE_MINOR_MAX)).toBe(PRICE_MINOR_MAX);
  });

  it("negatif tutarı reddeder", () => {
    const result = priceMinorSchema.safeParse(-1);
    expect(result.success).toBe(false);
  });

  it("ondalıklı tutarı reddeder", () => {
    const result = priceMinorSchema.safeParse(10.5);
    expect(result.success).toBe(false);
  });

  it("üst sınırı aşan tutarı reddeder", () => {
    const result = priceMinorSchema.safeParse(PRICE_MINOR_MAX + 1);
    expect(result.success).toBe(false);
  });
});
