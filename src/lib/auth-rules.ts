import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const emailSchema = z
  .string()
  .trim()
  .min(1, "E-posta adresini yaz.")
  .email("Geçerli bir e-posta adresi yaz.")
  .max(254, "E-posta adresi çok uzun.")
  .transform(normalizeEmail);

export function passwordIssues(password: string): string[] {
  const issues: string[] = [];

  if (password.length < PASSWORD_MIN_LENGTH) {
    issues.push("Şifre en az 8 karakter olmalı.");
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    issues.push("Şifre en fazla 128 karakter olabilir.");
  }
  if (!/\p{Ll}/u.test(password)) {
    issues.push("Şifrede en az bir küçük harf olmalı.");
  }
  if (!/\p{Lu}/u.test(password)) {
    issues.push("Şifrede en az bir büyük harf olmalı.");
  }
  if (!/\d/.test(password)) {
    issues.push("Şifrede en az bir rakam olmalı.");
  }

  return issues;
}

export const passwordSchema = z
  .string()
  .min(1, "Şifreni yaz.")
  .superRefine((value, ctx) => {
    for (const message of passwordIssues(value)) {
      ctx.addIssue({ code: "custom", message });
    }
  });

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
};

export function passwordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: "" };
  }

  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score += 1;
  if (/\p{Ll}/u.test(password) && /\p{Lu}/u.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (password.length >= 12 || /[^\p{L}\d]/u.test(password)) score += 1;

  const labels = ["", "Zayıf", "Orta", "İyi", "Güçlü"] as const;
  const clamped = Math.min(score, 4) as 0 | 1 | 2 | 3 | 4;
  return { score: clamped, label: labels[clamped] };
}

export function safeNextPath(value: string | null | undefined): string {
  if (!value) {
    return "/panel";
  }

  // Tarayıcılar ters eğik çizgiyi "/" sayar ve sekme/satır sonunu yok sayar.
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("://") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return "/panel";
  }

  return value;
}

/** "1.500,00", "15,90" ve yurt dışında yazılan "15.90" okunur. */
export function parseBudgetToMinor(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const compact = trimmed.replace(/\s/g, "");
  // Sonda 1-2 basamak bırakan nokta kuruş ayırır; diğer noktalar binliktir.
  const dotIsDecimal =
    /^\d+\.\d{1,2}$/.test(compact) ||
    /^\d{1,3}(,\d{3})+\.\d{1,2}$/.test(compact);
  const normalized = dotIsDecimal
    ? compact.replace(/,/g, "")
    : compact.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const [liraPart, kurusPart = ""] = normalized.split(".");
  const lira = Number(liraPart);
  const kurus = Number((kurusPart + "00").slice(0, 2));
  if (!Number.isInteger(lira) || !Number.isInteger(kurus)) {
    return null;
  }

  return lira * 100 + kurus;
}
