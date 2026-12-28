import { z } from "zod";

import { istanbulTodayUtc } from "@/lib/calc";
import { looksLikePaymentCard } from "@/lib/subscription";

export const CARD_NAME_MAX_LENGTH = 40;
export const PAUSE_NOTE_MAX_LENGTH = 200;
export const CARD_EXPIRY_SOON_MONTHS = 2;

const EXPIRY_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
const IBAN_LIKE = /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/i;
const CVV_ONLY = /^\d{3,4}$/;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function looksLikeIban(value: string): boolean {
  const compact = value.replace(/[\s-]/g, "").toUpperCase();
  return IBAN_LIKE.test(compact) || /^TR\d{24}$/.test(compact);
}

export function looksLikeCvv(value: string): boolean {
  const trimmed = value.trim();
  if (CVV_ONLY.test(trimmed)) {
    return true;
  }
  return /\bcvv\b/i.test(trimmed) && /\d{3,4}/.test(trimmed);
}

export function looksLikeSensitivePayment(value: string): boolean {
  if (looksLikePaymentCard(value)) {
    return true;
  }
  const digits = digitsOnly(value);
  if (digits.length >= 13 && digits.length <= 19) {
    return true;
  }
  return looksLikeIban(value) || looksLikeCvv(value);
}

export function parseExpiryMonth(value: string): string | null {
  const trimmed = value.trim();
  const iso = EXPIRY_MONTH.exec(trimmed);
  if (iso) {
    return `${iso[1]}-${iso[2]}`;
  }

  const dotted = /^(0[1-9]|1[0-2])[./](\d{4})$/.exec(trimmed);
  if (dotted) {
    return `${dotted[2]}-${dotted[1]}`;
  }

  return null;
}

export function expiryMonthEndUtc(expiryMonth: string): Date | null {
  const parsed = parseExpiryMonth(expiryMonth);
  if (!parsed) {
    return null;
  }
  const year = Number(parsed.slice(0, 4));
  const month = Number(parsed.slice(5, 7));
  return new Date(Date.UTC(year, month, 0));
}

export function cardExpiryState(
  expiryMonth: string,
  now: Date = new Date(),
): "ok" | "soon" | "expired" | "invalid" {
  const end = expiryMonthEndUtc(expiryMonth);
  if (!end) {
    return "invalid";
  }

  const today = istanbulTodayUtc(now);
  if (end.getTime() < today.getTime()) {
    return "expired";
  }

  const soon = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth() + CARD_EXPIRY_SOON_MONTHS + 1,
      0,
    ),
  );
  if (end.getTime() <= soon.getTime()) {
    return "soon";
  }
  return "ok";
}

export function formatExpiryMonth(expiryMonth: string): string {
  const parsed = parseExpiryMonth(expiryMonth);
  if (!parsed) {
    return expiryMonth;
  }
  return `${parsed.slice(5, 7)}.${parsed.slice(0, 4)}`;
}

export const cardWriteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Karta bir ad yaz.")
    .max(CARD_NAME_MAX_LENGTH, "Kart adı en fazla 40 karakter olabilir.")
    .refine(
      (value) => !looksLikeSensitivePayment(value),
      "Kart numarası, IBAN veya CVV yazma. Yalnızca karta verdiğin adı kullan.",
    ),
  expiryMonth: z
    .string()
    .trim()
    .refine(
      (value) => parseExpiryMonth(value) !== null,
      "Son kullanma ayını AA.YYYY gibi yaz.",
    ),
});

export const cardIdSchema = z
  .string()
  .trim()
  .min(8, "Kart bulunamadı.")
  .max(64, "Kart bulunamadı.");

export type CardWriteInput = z.infer<typeof cardWriteSchema>;
