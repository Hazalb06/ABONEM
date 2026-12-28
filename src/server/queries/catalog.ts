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
  /** Kişiye göre değişen planda resmî başlangıç fiyatı. */
  startingPrice: { priceMinor: number; checkedAt: string } | null;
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
  directAmount: boolean;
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
        directAmount: true,
        category: { select: { slug: true, name: true } },
        plans: {
          where: { isClosed: false },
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
            isStartingPrice: true,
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
      directAmount: service.directAmount,
      plans: service.plans
        .map(({ priceUpdatedAt, isStartingPrice, ...plan }) => {
          const checkedAt = isVerifiedPriceDate(priceUpdatedAt)
            ? toIsoDateUtc(priceUpdatedAt)
            : null;
          // Başlangıç fiyatı sabit fiyat sayılmaz; öneri ve kıyaslara girmez.
          if (isStartingPrice && checkedAt) {
            return {
              ...plan,
              priceMinor: 0,
              checkedAt: null,
              startingPrice: { priceMinor: plan.priceMinor, checkedAt },
            };
          }
          return { ...plan, checkedAt, startingPrice: null };
        })
        // Fiyatı veya başlangıç fiyatı bilinen planlar önce gelir.
        .sort(
          (a, b) =>
            Number(!a.checkedAt && !a.startingPrice) -
            Number(!b.checkedAt && !b.startingPrice),
        ),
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
