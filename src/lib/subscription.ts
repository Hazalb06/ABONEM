import { z } from "zod";

import { CURRENCY_CODES, parseIsoDateUtc, type CurrencyCode } from "@/lib/calc";
import { parseBudgetToMinor } from "@/lib/auth-rules";
import { PRICE_MINOR_MAX, priceMinorSchema } from "@/lib/money";
import { AMOUNT_KINDS, INSTALLMENT_MAX, INSTALLMENT_MIN } from "@/lib/payment";

export const NAME_MAX_LENGTH = 100;
export const PAYMENT_LABEL_MAX_LENGTH = 40;
export const PLAN_NAME_MAX_LENGTH = 100;
export const NOTES_MAX_LENGTH = 500;

/** Önerilerde öğrenci planı yalnızca öğrenciye sunulur. */
export function visibleCatalogPlans<T extends { isStudent: boolean }>(
  plans: T[],
  isStudent: boolean,
): T[] {
  return isStudent ? plans : plans.filter((plan) => !plan.isStudent);
}

/** Abonelik eklerken herkes öğrenci planını görür; öğrencide en üsttedir. */
export function orderedCatalogPlans<T extends { isStudent: boolean }>(
  plans: T[],
  isStudent: boolean,
): T[] {
  const student = plans.filter((plan) => plan.isStudent);
  const regular = plans.filter((plan) => !plan.isStudent);
  return isStudent ? [...student, ...regular] : [...regular, ...student];
}

/** Kapatılan plan veya tüm planları kapalı servis yeni eklenemez. */
export function isClosedPlanSelection(
  plans: { name: string; isClosed: boolean }[],
  planName: string,
): boolean {
  if (plans.length === 0) {
    return false;
  }
  return (
    plans.every((plan) => plan.isClosed) ||
    plans.some((plan) => plan.isClosed && plan.name === planName)
  );
}

/**
 * Plan seçimi atlanacaksa doğrudan açılacak planı döner:
 * kişiye göre değişen ödemeler ve fiyatı bilinmeyen tek plan.
 */
export function directAmountPlan<
  T extends { isStudent: boolean; checkedAt: string | null },
>(
  service: { directAmount: boolean; plans: T[] },
  isStudent: boolean,
): T | null {
  const first = orderedCatalogPlans(service.plans, isStudent)[0];
  if (!first) {
    return null;
  }
  if (service.directAmount) {
    return first;
  }
  return service.plans.length === 1 && first.checkedAt === null ? first : null;
}

export const CURRENCIES = CURRENCY_CODES;
export const STATUSES = ["ACTIVE", "TRIAL", "PAUSED", "CANCELLED"] as const;
export const CYCLES = ["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"] as const;

export const PAYMENT_LABELS = [
  "Kredi kartı",
  "Banka kartı",
  "Havale",
  "Diğer",
] as const;

export const STATUS_LABELS = {
  ACTIVE: "Aktif",
  TRIAL: "Deneme",
  PAUSED: "Durduruldu",
  CANCELLED: "İptal",
} as const;

export const CYCLE_LABELS = {
  WEEKLY: "Haftalık",
  MONTHLY: "Aylık",
  QUARTERLY: "3 aylık",
  YEARLY: "Yıllık",
} as const;

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  TRY: "Türk lirası (₺)",
  USD: "ABD doları ($)",
  EUR: "Euro (€)",
  GBP: "İngiliz sterlini (£)",
  CHF: "İsviçre frangı (CHF)",
  CAD: "Kanada doları (CAD)",
  AUD: "Avustralya doları (AUD)",
  SEK: "İsveç kronu (SEK)",
  NOK: "Norveç kronu (NOK)",
  DKK: "Danimarka kronu (DKK)",
  JPY: "Japon yeni (JPY)",
  KRW: "Güney Kore wonu (KRW)",
  CNY: "Çin yuanı (CNY)",
  RUB: "Rus rublesi (RUB)",
  SAR: "Suudi Arabistan riyali (SAR)",
  AED: "BAE dirhemi (AED)",
  QAR: "Katar riyali (QAR)",
  AZN: "Azerbaycan manatı (AZN)",
};

export const POPULAR_SERVICE_SLUGS = [
  "netflix",
  "spotify",
  "youtube-premium",
  "disney-plus",
  "amazon-prime",
  "chatgpt-plus",
  "apple-music",
  "icloud-plus",
] as const;

export const CATEGORY_TONE_CLASS = {
  video: "bg-primary/15 text-primary",
  muzik: "bg-secondary text-secondary-foreground",
  "yapay-zeka": "bg-accent text-accent-foreground",
  bulut: "bg-muted text-foreground",
  oyun: "bg-success/15 text-success",
  yazilim: "bg-warning/15 text-warning",
  egitim: "bg-primary/10 text-primary",
  haber: "bg-danger/10 text-danger",
  alisveris: "bg-accent text-accent-foreground",
  guzellik: "bg-primary/15 text-primary",
  spor: "bg-success/15 text-success",
  yemek: "bg-warning/15 text-warning",
  iletisim: "bg-secondary text-secondary-foreground",
  sosyal: "bg-accent text-accent-foreground",
  ulasim: "bg-muted text-foreground",
  ev: "bg-warning/15 text-warning",
  arac: "bg-secondary text-secondary-foreground",
  sigorta: "bg-primary/10 text-primary",
  evcil: "bg-success/15 text-success",
  uyelik: "bg-accent text-accent-foreground",
  is: "bg-muted text-foreground",
  diger: "bg-muted text-muted-foreground",
} as const;

const cardLike = /(?:\d[ -]*?){13,19}/;

export function looksLikePaymentCard(value: string): boolean {
  const normalized = value.replace(/\s+/g, " ");
  if (cardLike.test(normalized)) {
    return true;
  }
  const digits = value.replace(/\D/g, "");
  return digits.length >= 13 && digits.length <= 19;
}

export function parsePriceInput(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed === "0" || trimmed === "0,0" || trimmed === "0,00") {
    return 0;
  }

  return parseBudgetToMinor(trimmed);
}

export function formatPriceInput(amountMinor: number): string {
  const lira = Math.trunc(amountMinor / 100);
  const kurus = Math.abs(amountMinor % 100);
  return `${lira},${String(kurus).padStart(2, "0")}`;
}

const isoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tarihi GG.AA.YYYY için takvimden seç.")
  .refine((value) => parseIsoDateUtc(value) !== null, "Geçerli bir tarih seç.");

const nameSchema = z
  .string()
  .trim()
  .min(1, "Ad yaz.")
  .max(NAME_MAX_LENGTH, "Ad en fazla 100 karakter olabilir.");

const paymentLabelSchema = z
  .string()
  .trim()
  .max(PAYMENT_LABEL_MAX_LENGTH, "Ödeme etiketi en fazla 40 karakter olabilir.")
  .refine(
    (value) => value.length === 0 || !looksLikePaymentCard(value),
    "Kart numarası yazma. Yalnızca etiket kullan, örneğin Kredi kartı.",
  );

const notesSchema = z
  .string()
  .trim()
  .max(NOTES_MAX_LENGTH, "Not en fazla 500 karakter olabilir.")
  .refine((value) => !looksLikePaymentCard(value), "Nota kart numarası yazma.");

export const subscriptionWriteSchema = z
  .object({
    serviceId: z.string().trim().min(1).max(64).nullable(),
    customName: z.string().trim().max(NAME_MAX_LENGTH).nullable(),
    planName: nameSchema,
    priceMinor: priceMinorSchema,
    currency: z.enum(CURRENCIES),
    billingCycle: z.enum(CYCLES),
    categoryId: z.string().trim().min(1).max(64).nullable(),
    startDate: isoDateSchema,
    nextRenewalDate: isoDateSchema.optional().or(z.literal("")),
    autoRenew: z.boolean(),
    paymentLabel: paymentLabelSchema,
    paymentCardId: z
      .string()
      .trim()
      .max(64)
      .nullable()
      .optional()
      .or(z.literal("")),
    notes: notesSchema.default(""),
    isTrial: z.boolean(),
    trialEndsAt: isoDateSchema.optional().or(z.literal("")),
    amountKind: z.enum(AMOUNT_KINDS).default("FIXED"),
    isMandatory: z.boolean().default(false),
    installmentCount: z
      .number()
      .int("Taksit sayısı tam sayı olmalı.")
      .min(INSTALLMENT_MIN, "Taksit sayısı en az 1 olmalı.")
      .max(INSTALLMENT_MAX, "Taksit sayısı en fazla 360 olabilir.")
      .nullable()
      .optional(),
    installmentCurrent: z
      .number()
      .int("Taksit sırası tam sayı olmalı.")
      .min(INSTALLMENT_MIN, "Taksit sırası en az 1 olmalı.")
      .max(INSTALLMENT_MAX, "Taksit sırası en fazla 360 olabilir.")
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.serviceId && !value.customName) {
      ctx.addIssue({
        code: "custom",
        path: ["customName"],
        message: "Özel abonelik için bir ad yaz.",
      });
    }

    if (!value.serviceId && !value.categoryId) {
      ctx.addIssue({
        code: "custom",
        path: ["categoryId"],
        message: "Özel abonelik için bir kategori seç.",
      });
    }

    if (value.customName && value.customName.length > NAME_MAX_LENGTH) {
      ctx.addIssue({
        code: "custom",
        path: ["customName"],
        message: "Ad en fazla 100 karakter olabilir.",
      });
    }

    if (value.isTrial && !value.trialEndsAt) {
      ctx.addIssue({
        code: "custom",
        path: ["trialEndsAt"],
        message: "Deneme bitiş tarihini seç.",
      });
    }

    if (
      value.installmentCount &&
      value.installmentCurrent &&
      value.installmentCurrent > value.installmentCount
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["installmentCurrent"],
        message: "Taksit sırası toplam taksitten büyük olamaz.",
      });
    }
  });

export const subscriptionIdSchema = z
  .string()
  .trim()
  .min(8, "Abonelik bulunamadı.")
  .max(64, "Abonelik bulunamadı.");

export const statusSchema = z.enum(STATUSES);

export type SubscriptionWriteInput = z.infer<typeof subscriptionWriteSchema>;

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Bilgileri kontrol et.";
}

/** "Spotify", " spotify " ve "SPOTİFY" aynı abonelik sayılır. */
export function subscriptionNameKey(name: string): string {
  const plain = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");
  return plain.replace(/[^\p{L}\p{N}+]/gu, "") || plain.trim();
}

export function subscriptionCategory(item: {
  service: { category: { slug: string; name: string } } | null;
  category: { slug: string; name: string } | null;
}): { slug: string; name: string } {
  return (
    item.service?.category ?? item.category ?? { slug: "diger", name: "Diğer" }
  );
}

export { PRICE_MINOR_MAX };
