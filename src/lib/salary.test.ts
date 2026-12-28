import { describe, expect, it } from "vitest";

import {
  formatLaborHours,
  laborHoursTenths,
  salaryIsUsable,
} from "@/lib/salary";

describe("maaş ve saatlik emek", () => {
  it("maaş boş veya 0 iken hesap yapılmaz", () => {
    expect(salaryIsUsable(null)).toBe(false);
    expect(salaryIsUsable(0)).toBe(false);
    expect(laborHoursTenths(6000, null)).toBeNull();
    expect(laborHoursTenths(6000, 0)).toBeNull();
  });

  it("aylık tutarı 160 saate göre çevirir", () => {
    // 60,00 ₺ / (48.000,00 ₺ / 160 saat) = 0,2 saat
    expect(laborHoursTenths(6000, 4_800_000)).toBe(2);
    expect(formatLaborHours(2)).toBe("0,2");
  });

  it("maliyet yoksa saat göstermez", () => {
    expect(laborHoursTenths(0, 4_800_000)).toBeNull();
    expect(laborHoursTenths(null, 4_800_000)).toBeNull();
  });
});
