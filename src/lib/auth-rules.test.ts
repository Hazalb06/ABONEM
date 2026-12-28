import { describe, expect, it } from "vitest";

import {
  emailSchema,
  normalizeEmail,
  parseBudgetToMinor,
  passwordIssues,
  passwordStrength,
  safeNextPath,
} from "@/lib/auth-rules";

describe("normalizeEmail", () => {
  it("boşlukları siler ve küçük harfe çevirir", () => {
    expect(normalizeEmail("  Ali@Example.COM ")).toBe("ali@example.com");
  });
});

describe("emailSchema", () => {
  it("geçerli e-postayı normalize eder", () => {
    expect(emailSchema.parse("  Ada@Mail.com ")).toBe("ada@mail.com");
  });
});

describe("passwordIssues", () => {
  it("kurallara uyan şifreyi kabul eder", () => {
    expect(passwordIssues("Guclu1ab")).toEqual([]);
  });

  it("kısa veya eksik şifreyi reddeder", () => {
    expect(passwordIssues("abc")).toContain("Şifre en az 8 karakter olmalı.");
    expect(passwordIssues("abcdefgh")).toContain(
      "Şifrede en az bir büyük harf olmalı.",
    );
    expect(passwordIssues("ABCDEFGH")).toContain(
      "Şifrede en az bir küçük harf olmalı.",
    );
    expect(passwordIssues("Abcdefgh")).toContain(
      "Şifrede en az bir rakam olmalı.",
    );
  });
});

describe("passwordStrength", () => {
  it("boş şifrede etiket göstermez", () => {
    expect(passwordStrength("")).toEqual({ score: 0, label: "" });
  });

  it("güçlü şifreyi yüksek puanlar", () => {
    expect(passwordStrength("Guclu1ab!!xyz").score).toBe(4);
  });
});

describe("safeNextPath", () => {
  it("yalnızca uygulama içi yolları kabul eder", () => {
    expect(safeNextPath("/abonelikler")).toBe("/abonelikler");
    expect(safeNextPath("https://evil.example")).toBe("/panel");
    expect(safeNextPath("//evil.example")).toBe("/panel");
    expect(safeNextPath("/\\evil.example")).toBe("/panel");
    expect(safeNextPath("/\t/evil.example")).toBe("/panel");
    expect(safeNextPath(null)).toBe("/panel");
  });
});

describe("parseBudgetToMinor", () => {
  it("Türkçe tutarı kuruşa çevirir", () => {
    expect(parseBudgetToMinor("1.500,50")).toBe(150050);
    expect(parseBudgetToMinor("")).toBeNull();
    expect(parseBudgetToMinor("abc")).toBeNull();
  });
});
