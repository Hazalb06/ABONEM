import "server-only";

import { cacheLife } from "next/cache";

import { prisma } from "@/server/db";

export type CatalogPlan = {
  id: string;
  name: string;
  priceMinor: number;
  currency: "TRY" | "USD" | "EUR";
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  maxMembers: number;
  isStudent: boolean;
};

export type CatalogService = {
  id: string;
  slug: string;
  name: string;
  brandColor: string;
  categorySlug: string;
  categoryName: string;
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
      plans: service.plans,
    })),
  };
}
