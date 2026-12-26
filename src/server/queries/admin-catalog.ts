import "server-only";

import {
  ADMIN_CATALOG_PAGE_SIZE,
  catalogPageCount,
  clampCatalogPage,
} from "@/lib/admin-catalog";
import { isVerifiedPriceDate } from "@/lib/price-catalog";
import { prisma } from "@/server/db";
import type { CurrencyCode } from "@/lib/calc";

export type AdminCatalogPlan = {
  id: string;
  name: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  serviceId: string;
  serviceName: string;
  verified: boolean;
};

export async function listAdminCatalogPlans(options: {
  query: string;
  page: number;
}): Promise<{
  plans: AdminCatalogPlan[];
  total: number;
  page: number;
  pageCount: number;
}> {
  const where = options.query
    ? {
        OR: [
          { name: { contains: options.query, mode: "insensitive" as const } },
          {
            service: {
              name: { contains: options.query, mode: "insensitive" as const },
            },
          },
        ],
      }
    : {};

  const total = await prisma.servicePlan.count({ where });
  const page = clampCatalogPage(options.page, total);
  const plans = await prisma.servicePlan.findMany({
    where,
    orderBy: [{ service: { name: "asc" } }, { name: "asc" }],
    skip: (page - 1) * ADMIN_CATALOG_PAGE_SIZE,
    take: ADMIN_CATALOG_PAGE_SIZE,
    select: {
      id: true,
      name: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      priceUpdatedAt: true,
      serviceId: true,
      service: { select: { name: true } },
    },
  });

  return {
    plans: plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      priceMinor: plan.priceMinor,
      currency: plan.currency,
      billingCycle: plan.billingCycle,
      serviceId: plan.serviceId,
      serviceName: plan.service.name,
      verified: isVerifiedPriceDate(plan.priceUpdatedAt),
    })),
    total,
    page,
    pageCount: catalogPageCount(total),
  };
}
