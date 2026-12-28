import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { toIsoDateUtc, type CurrencyCode } from "@/lib/calc";
import { isVerifiedPriceDate } from "@/lib/price-catalog";
import { prisma } from "@/server/db";

export const CATALOG_CACHE_TAG = "catalog";

export type CatalogPlan = {
  id: string;
  name: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  maxMembers: number;
  isStudent: boolean;
  /** Fiyatın doğrulandığı gün; doğrulanmadıysa null. */
  checkedAt: string | null;
};

export type CatalogService = {
  id: string;
  slug: string;
  name: string;
  brandColor: string;
  categorySlug: string;
  categoryName: string;
  amountKind: "FIXED" | "VARIABLE";
  isMandatory: boolean;
  plans: CatalogPlan[];
};

export type CatalogCategory = {
  id: string;
  slug: string;
  name: string;
};

export async function getCatalog(): Promise<{
  categories: CatalogCategory[];
  services: CatalogService[];
}> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  const [categories, services] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, slug: true, name: true },
    }),
    prisma.service.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        brandColor: true,
        amountKind: true,
        isMandatory: true,
        category: { select: { slug: true, name: true } },
        plans: {
          orderBy: { priceMinor: "asc" },
          select: {
            id: true,
            name: true,
            priceMinor: true,
            currency: true,
            billingCycle: true,
            maxMembers: true,
            isStudent: true,
            priceUpdatedAt: true,
          },
        },
      },
    }),
  ]);

  return {
    categories,
    services: services.map((service) => ({
      id: service.id,
      slug: service.slug,
      name: service.name,
      brandColor: service.brandColor,
      categorySlug: service.category.slug,
      categoryName: service.category.name,
      amountKind: service.amountKind,
      isMandatory: service.isMandatory,
      plans: service.plans
        .map(({ priceUpdatedAt, ...plan }) => ({
          ...plan,
          checkedAt: isVerifiedPriceDate(priceUpdatedAt)
            ? toIsoDateUtc(priceUpdatedAt)
            : null,
        }))
        // Fiyatı bilinen planlar önce gelir.
        .sort((a, b) => Number(!a.checkedAt) - Number(!b.checkedAt)),
    })),
  };
}

/** Kullanıcının planı katalogda farklı bir doğrulanmış fiyatla duruyorsa onu döner. */
export function findPriceDifference(
  subscription: {
    serviceId: string | null;
    planName: string;
    priceMinor: number;
    currency: string;
    billingCycle: string;
    status: string;
  },
  services: CatalogService[],
): CatalogPlan | null {
  if (!subscription.serviceId || subscription.status === "CANCELLED") {
    return null;
  }

  const plan = services
    .find((service) => service.id === subscription.serviceId)
    ?.plans.find((item) => item.name === subscription.planName);

  if (
    !plan?.checkedAt ||
    plan.currency !== subscription.currency ||
    plan.billingCycle !== subscription.billingCycle ||
    plan.priceMinor === subscription.priceMinor
  ) {
    return null;
  }

  return plan;
}
