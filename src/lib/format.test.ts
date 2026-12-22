import { describe, expect, it } from "vitest";

import {
  formatDate,
  formatFxMoney,
  formatMoney,
  formatRelative,
} from "@/lib/format";

describe("formatMoney", () => {
  it("kuruşu Türk lirası biçiminde yazar", () => {
    expect(formatMoney(124990, "TRY")).toBe("1.249,90 ₺");
  });

  it("sıfırı iki ondalıkla yazar", () => {
    expect(formatMoney(0, "TRY")).toBe("0,00 ₺");
  });

  it("tam sayı olmayan tutarı kabul etmez", () => {
    expect(() => formatMoney(1.5, "TRY")).toThrow(
      "Tutar kuruş cinsinden tam sayı olmalı.",
    );
  });
});

describe("formatFxMoney", () => {
  it("dövizli tutarı TL karşılığıyla yazar", () => {
    expect(formatFxMoney(2000, "USD", 69040)).toBe("$20,00 ≈ 690,40 ₺");
  });

  it("kur yoksa yalnızca orijinal tutarı yazar", () => {
    expect(formatFxMoney(2000, "USD", null)).toBe("$20,00");
  });
});

describe("formatDate", () => {
  it("tarihi İstanbul saatine göre GG.AA.YYYY yazar", () => {
    expect(formatDate(new Date("2026-03-15T21:30:00.000Z"))).toBe("16.03.2026");
    expect(formatDate(new Date("2026-01-05T00:00:00.000Z"))).toBe("05.01.2026");
  });
});

describe("formatRelative", () => {
  const now = new Date("2026-06-15T12:00:00.000Z");

  it("gün farkını sade Türkçe yazar", () => {
    expect(formatRelative(new Date("2026-06-15T09:00:00.000Z"), now)).toBe(
      "bugün",
    );
    expect(formatRelative(new Date("2026-06-16T12:00:00.000Z"), now)).toBe(
      "yarın",
    );
    expect(formatRelative(new Date("2026-06-14T12:00:00.000Z"), now)).toBe(
      "dün",
    );
    expect(formatRelative(new Date("2026-06-18T12:00:00.000Z"), now)).toBe(
      "3 gün sonra",
    );
    expect(formatRelative(new Date("2026-06-12T12:00:00.000Z"), now)).toBe(
      "3 gün önce",
    );
  });

  it("İstanbul gün değişimini kullanır", () => {
    const lateEvening = new Date("2026-06-15T21:30:00.000Z");
    expect(
      formatRelative(new Date("2026-06-15T12:00:00.000Z"), lateEvening),
    ).toBe("dün");
  });
});
