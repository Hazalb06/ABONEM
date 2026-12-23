import { z } from "zod";

import { parseIsoDateUtc } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { priceMinorSchema } from "@/lib/money";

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
    currency: z.enum(["TRY", "USD", "EUR"]),
    billingCycle: z.enum(["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"]),
    maxMembers: z.number().int().min(1).max(20).default(1),
    isStudent: z.boolean().default(false),
    checkedAt: checkedAtSchema,
  })
  .refine(
    (plan) => plan.price !== null || plan.checkedAt === null,
    "Fiyatsız plan doğrulanmış sayılamaz.",
  );

const catalogSchema = z.object({
  updatedAt: z.string(),
  services: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(60),
        plans: z.array(planSchema).min(1).max(20),
      }),
    )
    .min(1)
    .max(500),
});

export type PricePlan = {
  name: string;
  priceMinor: number;
  currency: "TRY" | "USD" | "EUR";
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  maxMembers: number;
  isStudent: boolean;
  checkedAt: string | null;
};

export type PriceService = { slug: string; plans: PricePlan[] };

export function parsePriceCatalog(input: unknown): PriceService[] {
  const parsed = catalogSchema.parse(input);

  return parsed.services.map((service) => ({
    slug: service.slug,
    plans: service.plans.map(({ price, ...plan }) => ({
      ...plan,
      priceMinor: priceMinorSchema.parse(Math.round((price ?? 0) * 100)),
    })),
  }));
}

export function checkedAtDate(checkedAt: string | null): Date {
  return (checkedAt && parseIsoDateUtc(checkedAt)) || UNVERIFIED_PRICE_DATE;
}

export function isVerifiedPriceDate(date: Date): boolean {
  return date.getTime() > UNVERIFIED_PRICE_DATE.getTime();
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
}): { title: string; body: string } {
  const price = formatMoney(options.newPriceMinor, options.currency);
  const own = formatMoney(options.userPriceMinor, options.currency);
  return {
    title: `${options.serviceName} ${options.planName} fiyatı ${price} oldu`,
    body: `Senin kaydında ${own} yazıyor. Aboneliği açıp tek dokunuşla güncelleyebilirsin.`,
  };
}
