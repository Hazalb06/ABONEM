import "server-only";

import { cache } from "react";

import { categoryNameOf, categorySlugOf } from "@/lib/category-chart";
import {
  HISTORY_MONTHS,
  PROJECTION_MONTHS,
  hasPastSpendHistory,
  historyMissingRate,
  monthlySpendHistory,
  monthlySpendProjection,
  periodCategorySpend,
  type AnalysisPeriod,
  type HistorySubscription,
  type PriceHistoryEntry,
} from "@/lib/history";
import { addUtcDays } from "@/lib/reminders";
import { subscriptionCategory } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { getUserFxRates } from "@/server/queries/fx";

const analysisSelect = {
  id: true,
  priceMinor: true,
  currency: true,
  billingCycle: true,
  startDate: true,
  nextRenewalDate: true,
  autoRenew: true,
  trialEndsAt: true,
  status: true,
  updatedAt: true,
  service: {
    select: {
      category: { select: { slug: true, name: true } },
    },
  },
  category: { select: { slug: true, name: true } },
  priceHistory: {
    orderBy: { changedAt: "asc" as const },
    select: {
      oldPriceMinor: true,
      newPriceMinor: true,
      changedAt: true,
    },
  },
} as const;

function endedAt(row: {
  status: HistorySubscription["status"];
  updatedAt: Date;
  nextRenewalDate: Date;
  autoRenew: boolean;
}): Date | null {
  const stoppedAt =
    row.status === "CANCELLED" || row.status === "PAUSED"
      ? row.updatedAt
      : null;

  if (row.autoRenew) {
    return stoppedAt;
  }

  // Yenilenmeyen abonelikte yenileme günü ödeme alınmaz.
  const lastDay = addUtcDays(row.nextRenewalDate, -1);
  return stoppedAt && stoppedAt.getTime() < lastDay.getTime()
    ? stoppedAt
    : lastDay;
}

export const getAnalysisData = cache(
  async (userId: string, period: AnalysisPeriod) => {
    const [rows, rates] = await Promise.all([
      prisma.subscription.findMany({
        where: { userId },
        select: analysisSelect,
        orderBy: { startDate: "asc" },
      }),
      getUserFxRates(userId),
    ]);

    const subscriptions: HistorySubscription[] = rows.map((row) => {
      const category = subscriptionCategory(row);
      return {
        id: row.id,
        priceMinor: row.priceMinor,
        currency: row.currency,
        billingCycle: row.billingCycle,
        startDate: row.startDate,
        status: row.status,
        endedAt: endedAt(row),
        autoRenew: row.autoRenew,
        trialEndsAt: row.trialEndsAt,
        categorySlug: categorySlugOf(category.slug),
        categoryName: categoryNameOf(category.slug, category.name),
      };
    });

    const priceHistory: PriceHistoryEntry[] = rows.flatMap((row) =>
      row.priceHistory.map((entry) => ({
        subscriptionId: row.id,
        oldPriceMinor: entry.oldPriceMinor,
        newPriceMinor: entry.newPriceMinor,
        changedAt: entry.changedAt,
      })),
    );

    const category = periodCategorySpend(
      subscriptions,
      priceHistory,
      period,
      rates,
    );
    const history = monthlySpendHistory(
      subscriptions,
      priceHistory,
      HISTORY_MONTHS,
      rates,
    );
    const projection = monthlySpendProjection(
      subscriptions,
      PROJECTION_MONTHS,
      rates,
    );

    return {
      rates,
      hasSubscriptions: subscriptions.length > 0,
      hasHistory: hasPastSpendHistory(subscriptions),
      period,
      categoryRows: category.rows,
      periodTotal: category.total,
      history,
      projection,
      missingRate:
        category.total.missingRate ||
        historyMissingRate(history) ||
        historyMissingRate(projection) ||
        rates.missing,
    };
  },
);

export type AnalysisData = Awaited<ReturnType<typeof getAnalysisData>>;
