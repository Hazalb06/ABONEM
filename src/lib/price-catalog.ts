import { z } from "zod";

import {
  CURRENCY_CODES,
  parseIsoDateUtc,
  toYearly,
  type BillingCycleValue,
  type CurrencyCode,
} from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { priceMinorSchema } from "@/lib/money";
import { planLabel, turkish, type Translator } from "@/lib/i18n/translate";

/** Doğrulanmamış fiyatlar bu tarihle saklanır; ekranda fiyat gösterilmez. */
export const UNVERIFIED_PRICE_DATE = new Date(0);

/** Tek seferde bundan büyük değişim hata sayılır ve elle kontrol bekler. */
export const MAX_PRICE_RATIO = 3;

const checkedAtSchema = z
  .string()
  .refine((value) => parseIsoDateUtc(value) !== null, "Tarih geçersiz.")
  .nullable();

const planSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    /** Doğrulanmış fiyat yoksa null; kullanıcı ödediğini yazar. */
    price: z.number().min(0).nullable(),
    currency: z.enum(CURRENCY_CODES),
    billingCycle: z.enum(["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"]),
    maxMembers: z.number().int().min(1).max(20).default(1),
    isStudent: z.boolean().default(false),
    checkedAt: checkedAtSchema,
    source: z
      .url({ protocol: /^https$/ })
      .max(300)
      .nullable()
      .default(null),
    isClosed: z.boolean().default(false),
    isStartingPrice: z.boolean().default(false),
    /** Elle doğrulanmış düzeltme; şüpheli değişim kontrolünü atlar. */
    correction: z.boolean().default(false),
  })
  .refine(
    (plan) => plan.price !== null || plan.checkedAt === null,
    "Fiyatsız plan doğrulanmış sayılamaz.",
  )
  .refine(
    (plan) => !plan.isStartingPrice || plan.checkedAt !== null,
    "Başlangıç fiyatı doğrulanmış olmalı.",
  );

const catalogSchema = z.object({
  updatedAt: z.string(),
  services: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(60),
        directAmount: z.boolean().default(false),
        plans: z.array(planSchema).min(1).max(20),
      }),
    )
    .min(1)
    .max(500),
});

export type PricePlan = {
  name: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  maxMembers: number;
  isStudent: boolean;
  checkedAt: string | null;
  source: string | null;
  isClosed: boolean;
  isStartingPrice: boolean;
  correction: boolean;
};

export type PriceService = {
  slug: string;
  directAmount: boolean;
  plans: PricePlan[];
};

export function parsePriceCatalog(input: unknown): PriceService[] {
  const parsed = catalogSchema.parse(input);

  return parsed.services.map((service) => ({
    slug: service.slug,
    directAmount: service.directAmount,
    plans: service.plans.map(({ price, ...plan }) => ({
      ...plan,
      priceMinor: priceMinorSchema.parse(Math.round((price ?? 0) * 100)),
    })),
  }));
}

/** Fiyattan bağımsız katalog işaretleri. */
export function catalogPlanFlags(plan: PricePlan) {
  return {
    sourceUrl: plan.source,
    isClosed: plan.isClosed,
    isStartingPrice: plan.isStartingPrice,
  };
}

export function checkedAtDate(checkedAt: string | null): Date {
  return (checkedAt && parseIsoDateUtc(checkedAt)) || UNVERIFIED_PRICE_DATE;
}

export function isVerifiedPriceDate(date: Date): boolean {
  return date.getTime() > UNVERIFIED_PRICE_DATE.getTime();
}

/**
 * Katalog listesi, yöneticinin kaydettiği fiyatı yalnızca kontrol tarihi
 * daha yeniyse ezer. Tarih yoksa veya aynıysa yönetici fiyatı kalır.
 */
export function shouldApplyCatalogPrice(options: {
  catalogCheckedAt: string | null;
  currentPriceUpdatedAt: Date;
}): boolean {
  if (!options.catalogCheckedAt) {
    return false;
  }
  const catalogDate = parseIsoDateUtc(options.catalogCheckedAt);
  if (!catalogDate) {
    return false;
  }
  return catalogDate.getTime() > options.currentPriceUpdatedAt.getTime();
}

export function adminCatalogSaveKind(options: {
  currentPriceMinor: number;
  nextPriceMinor: number;
  verified: boolean;
}): "unchanged" | "verify" | "update" {
  if (options.currentPriceMinor !== options.nextPriceMinor) {
    return "update";
  }
  return options.verified ? "unchanged" : "verify";
}

type PriceFields = Pick<PricePlan, "priceMinor" | "currency" | "billingCycle">;

export function hasPriceChanged(
  before: PriceFields,
  after: PriceFields,
): boolean {
  return (
    before.priceMinor !== after.priceMinor ||
    before.currency !== after.currency ||
    before.billingCycle !== after.billingCycle
  );
}

/** Yazım hatası (60 yerine 6000 gibi) otomatik yayılmasın. */
export function isSuspiciousChange(
  before: PriceFields,
  after: PriceFields,
): boolean {
  if (
    before.currency !== after.currency ||
    before.billingCycle !== after.billingCycle
  ) {
    return true;
  }
  if (before.priceMinor === 0 || after.priceMinor === 0) {
    return before.priceMinor !== after.priceMinor;
  }
  const ratio = after.priceMinor / before.priceMinor;
  return ratio > MAX_PRICE_RATIO || ratio < 1 / MAX_PRICE_RATIO;
}

export function priceChangeCopy(options: {
  serviceName: string;
  planName: string;
  currency: string;
  newPriceMinor: number;
  userPriceMinor: number;
  billingCycle?: BillingCycleValue;
  t?: Translator;
}): { title: string; body: string } {
  const t = options.t ?? turkish;
  const price = formatMoney(options.newPriceMinor, options.currency, t.locale);
  const own = formatMoney(options.userPriceMinor, options.currency, t.locale);
  const yearlyDelta = options.billingCycle
    ? toYearly(options.newPriceMinor, options.billingCycle) -
      toYearly(options.userPriceMinor, options.billingCycle)
    : 0;
  const yearly = formatMoney(Math.abs(yearlyDelta), options.currency, t.locale);
  const yearlyText =
    yearlyDelta > 0
      ? t(" Yılda {tutar} fazla ödeyeceksin.", { tutar: yearly })
      : yearlyDelta < 0
        ? t(" Yılda {tutar} daha az ödeyeceksin.", { tutar: yearly })
        : "";
  return {
    title: t("{servis} {plan} fiyatı {tutar} oldu", {
      servis: t(options.serviceName),
      plan: planLabel(t, options.planName),
      tutar: price,
    }),
    body:
      t(
        "Senin kaydında {tutar} yazıyor. Aboneliği açıp tek dokunuşla güncelleyebilirsin.",
        { tutar: own },
      ) + yearlyText,
  };
}

export function catalogCheckCopy(options: {
  serviceName: string;
  planName: string;
  t?: Translator;
}): { title: string; body: string } {
  const t = options.t ?? turkish;
  return {
    title: t("{servis} fiyatı değişmiş olabilir, kontrol et", {
      servis: t(options.serviceName),
    }),
    body: t("{plan} planının katalog fiyatı güncellendi.", {
      plan: planLabel(t, options.planName),
    }),
  };
}

export function pricePercentChange(
  oldPriceMinor: number,
  newPriceMinor: number,
): number | null {
  if (
    !Number.isInteger(oldPriceMinor) ||
    !Number.isInteger(newPriceMinor) ||
    oldPriceMinor <= 0
  ) {
    return null;
  }
  return Math.round(((newPriceMinor - oldPriceMinor) * 100) / oldPriceMinor);
}

export function priceUpdateCopy(options: {
  serviceName: string;
  currency: string;
  oldPriceMinor: number;
  newPriceMinor: number;
  yearlyImpactMinor: number;
  t?: Translator;
}): { title: string; body: string } {
  const t = options.t ?? turkish;
  const oldPrice = formatMoney(
    options.oldPriceMinor,
    options.currency,
    t.locale,
  );
  const newPrice = formatMoney(
    options.newPriceMinor,
    options.currency,
    t.locale,
  );
  const yearly = formatMoney(
    Math.abs(options.yearlyImpactMinor),
    options.currency,
    t.locale,
  );
  const percent = pricePercentChange(
    options.oldPriceMinor,
    options.newPriceMinor,
  );
  const increased = options.newPriceMinor > options.oldPriceMinor;
  const percentLabel = percent === null ? "" : ` (%${Math.abs(percent)})`;
  const title = increased
    ? t("{servis} fiyatı {eski} → {yeni}{yuzde}", {
        servis: t(options.serviceName),
        eski: oldPrice,
        yeni: newPrice,
        yuzde: percentLabel,
      })
    : t("{servis} fiyatı indi: {eski} → {yeni}{yuzde}", {
        servis: t(options.serviceName),
        eski: oldPrice,
        yeni: newPrice,
        yuzde: percentLabel,
      });
  const body = increased
    ? t("Yıllık etkisi: +{tutar}", { tutar: yearly })
    : t("Yıllık etkisi: −{tutar}", { tutar: yearly });
  return { title, body };
}
