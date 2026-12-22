import "server-only";

import { cache } from "react";

import { POPULAR_SERVICE_SLUGS } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { getCatalog, type CatalogService } from "@/server/queries/catalog";
import { getLatestFxRates } from "@/server/queries/fx";

const dashboardSelect = {
  id: true,
  customName: true,
  planName: true,
  priceMinor: true,
  currency: true,
  billingCycle: true,
  nextRenewalDate: true,
  status: true,
  trialEndsAt: true,
  service: {
    select: {
      name: true,
      brandColor: true,
    },
  },
  usageLogs: {
    orderBy: { usedAt: "desc" as const },
    take: 1,
    select: { usedAt: true },
  },
} as const;

export type DashboardSubscription = {
  id: string;
  name: string;
  brandColor: string | null;
  planName: string;
  priceMinor: number;
  currency: "TRY" | "USD" | "EUR";
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  nextRenewalDate: Date;
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
  trialEndsAt: Date | null;
  lastUsedAt: Date | null;
};

export type DashboardData = {
  subscriptions: DashboardSubscription[];
  monthlyBudgetMinor: number | null;
  rates: Awaited<ReturnType<typeof getLatestFxRates>>;
  popularServices: CatalogService[];
};

function displayName(item: {
  customName: string | null;
  planName: string;
  service: { name: string } | null;
}): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export const getDashboardData = cache(
  async (userId: string): Promise<DashboardData> => {
    const [rows, settings, rates, catalog] = await Promise.all([
      prisma.subscription.findMany({
        where: { userId },
        select: dashboardSelect,
        orderBy: { nextRenewalDate: "asc" },
      }),
      prisma.userSettings.findUnique({
        where: { userId },
        select: { monthlyBudgetMinor: true },
      }),
      getLatestFxRates(),
      getCatalog(),
    ]);

    const popularServices = POPULAR_SERVICE_SLUGS.map((slug) =>
      catalog.services.find((service) => service.slug === slug),
    ).filter((service): service is CatalogService => Boolean(service));

    return {
      subscriptions: rows.map((row) => ({
        id: row.id,
        name: displayName(row),
        brandColor: row.service?.brandColor ?? null,
        planName: row.planName,
        priceMinor: row.priceMinor,
        currency: row.currency,
        billingCycle: row.billingCycle,
        nextRenewalDate: row.nextRenewalDate,
        status: row.status,
        trialEndsAt: row.trialEndsAt,
        lastUsedAt: row.usageLogs[0]?.usedAt ?? null,
      })),
      monthlyBudgetMinor: settings?.monthlyBudgetMinor ?? null,
      rates,
      popularServices,
    };
  },
);
