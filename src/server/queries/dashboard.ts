import "server-only";

import { cache } from "react";

import type { CurrencyCode } from "@/lib/calc";
import { countedSubscriptionPrice } from "@/server/queries/own-share";
import {
  currentPaymentMonthKey,
  installmentProgressLabel,
  isInstallmentFinished,
  resolveMonthAmount,
} from "@/lib/payment";
import { POPULAR_SERVICE_SLUGS } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { getCatalog, type CatalogService } from "@/server/queries/catalog";
import { getUserFxRates } from "@/server/queries/fx";

const dashboardSelect = {
  id: true,
  customName: true,
  planName: true,
  priceMinor: true,
  currency: true,
  billingCycle: true,
  startDate: true,
  nextRenewalDate: true,
  autoRenew: true,
  status: true,
  trialEndsAt: true,
  isShared: true,
  amountKind: true,
  isMandatory: true,
  installmentCount: true,
  installmentPaid: true,
  resumeDate: true,
  pauseNote: true,
  monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
  sharedMembers: { select: { shareMinor: true } },
  service: {
    select: {
      name: true,
      brandColor: true,
    },
  },
} as const;

export type DashboardSubscription = {
  id: string;
  name: string;
  brandColor: string | null;
  planName: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  startDate: Date;
  nextRenewalDate: Date;
  autoRenew: boolean;
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
  trialEndsAt: Date | null;
  lastUsedAt: Date | null;
  frequency: "DAILY" | "WEEKLY_FEW" | "MONTHLY_FEW" | "RARELY" | "NEVER" | null;
  amountKind: "FIXED" | "VARIABLE";
  amountEstimated: boolean;
  isMandatory: boolean;
  installmentCount: number | null;
  installmentPaid: number;
  installmentFinished: boolean;
  installmentLabel: string | null;
  resumeDate: Date | null;
  pauseNote: string | null;
};

export type DashboardData = {
  subscriptions: DashboardSubscription[];
  monthlyBudgetMinor: number | null;
  countOwnShareOnly: boolean;
  rates: Awaited<ReturnType<typeof getUserFxRates>>;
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
        select: { monthlyBudgetMinor: true, countOwnShareOnly: true },
      }),
      getUserFxRates(userId),
      getCatalog(),
    ]);

    const popularServices = POPULAR_SERVICE_SLUGS.map((slug) =>
      catalog.services.find((service) => service.slug === slug),
    ).filter((service): service is CatalogService => Boolean(service));
    const countOwnShareOnly = settings?.countOwnShareOnly ?? true;

    return {
      subscriptions: rows.map((row) => {
        const resolved = resolveMonthAmount({
          amountKind: row.amountKind,
          priceMinor: row.priceMinor,
          monthlyAmounts: row.monthlyAmounts,
          monthKey: currentPaymentMonthKey(),
        });
        const finished = isInstallmentFinished({
          installmentCount: row.installmentCount,
          installmentPaid: row.installmentPaid,
        });
        return {
          id: row.id,
          name: displayName(row),
          brandColor: row.service?.brandColor ?? null,
          planName: row.planName,
          priceMinor: countedSubscriptionPrice({
            priceMinor: resolved.amountMinor,
            isShared: row.isShared,
            memberShareMinors: row.sharedMembers.map(
              (member) => member.shareMinor,
            ),
            countOwnShareOnly,
          }),
          currency: row.currency,
          billingCycle: row.billingCycle,
          startDate: row.startDate,
          nextRenewalDate: row.nextRenewalDate,
          autoRenew: finished ? false : row.autoRenew,
          status: row.status,
          trialEndsAt: row.trialEndsAt,
          lastUsedAt: null,
          frequency: null,
          amountKind: row.amountKind,
          amountEstimated: resolved.estimated,
          isMandatory: row.isMandatory,
          installmentCount: row.installmentCount,
          installmentPaid: row.installmentPaid,
          installmentFinished: finished,
          installmentLabel: installmentProgressLabel({
            installmentCount: row.installmentCount,
            installmentPaid: row.installmentPaid,
          }),
          resumeDate: row.resumeDate,
          pauseNote: row.pauseNote,
        };
      }),
      monthlyBudgetMinor: settings?.monthlyBudgetMinor ?? null,
      countOwnShareOnly,
      rates,
      popularServices,
    };
  },
);
