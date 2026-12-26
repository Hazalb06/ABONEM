import { describe, expect, it } from "vitest";

import {
  formatDate,
  formatDayMonth,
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

describe("formatDayMonth", () => {
  it("günü ve ay adını yazar", () => {
    expect(formatDayMonth(new Date("2026-12-15T00:00:00.000Z"))).toBe(
      "15 Aralık",
    );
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

describe("ana para birimi frank iken", () => {
  it("lira tutarın frank karşılığını yazar", () => {
    const text = formatFxMoney(60000, "TRY", 1000, "tr", "CHF");
    expect(text).toContain("600,00 ₺ ≈ ");
    expect(text).toContain("CHF");
    expect(text).toContain("10,00");
  });

  it("frank tutarı tek başına yazar", () => {
    expect(formatFxMoney(1590, "CHF", 1590, "tr", "CHF")).not.toContain("≈");
  });

  it("yen ve wonda kuruş göstermez", () => {
    expect(formatMoney(128000, "JPY", "ja")).not.toContain(".00");
    expect(formatMoney(1490000, "KRW", "ko")).toContain("14,900");
  });
});
