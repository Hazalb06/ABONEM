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
import {
  currentPaymentMonthKey,
  isInstallmentFinished,
  resolveMonthAmount,
} from "@/lib/payment";
import { countedMonthlyAmounts } from "@/lib/split";
import { subscriptionCategory } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { getUserFxRates } from "@/server/queries/fx";
import {
  countedHistoryPrice,
  countedSubscriptionPrice,
  getCountOwnShareOnly,
} from "@/server/queries/own-share";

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
  isShared: true,
  sharedMembers: { select: { shareMinor: true } },
  service: {
    select: {
      category: { select: { slug: true, name: true } },
    },
  },
  category: { select: { slug: true, name: true } },
  amountKind: true,
  installmentCount: true,
  installmentPaid: true,
  monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
  priceHistory: {
    orderBy: { changedAt: "asc" as const },
    select: {
      oldPriceMinor: true,
      newPriceMinor: true,
      oldBillingCycle: true,
      newBillingCycle: true,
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
    const [rows, rates, countOwnShareOnly] = await Promise.all([
      prisma.subscription.findMany({
        where: { userId },
        select: analysisSelect,
        orderBy: { startDate: "asc" },
      }),
      getUserFxRates(userId),
      getCountOwnShareOnly(userId),
    ]);

    const countedById = new Map<string, { full: number; counted: number }>();
    const subscriptions: HistorySubscription[] = rows.map((row) => {
      const category = subscriptionCategory(row);
      const resolved = resolveMonthAmount({
        amountKind: row.amountKind,
        priceMinor: row.priceMinor,
        monthlyAmounts: row.monthlyAmounts,
        monthKey: currentPaymentMonthKey(),
      });
      const counted = countedSubscriptionPrice({
        priceMinor: resolved.amountMinor,
        isShared: row.isShared,
        memberShareMinors: row.sharedMembers.map((member) => member.shareMinor),
        countOwnShareOnly,
      });
      countedById.set(row.id, { full: resolved.amountMinor, counted });
      const finished = isInstallmentFinished({
        installmentCount: row.installmentCount,
        installmentPaid: row.installmentPaid,
      });
      return {
        id: row.id,
        priceMinor: counted,
        currency: row.currency,
        billingCycle: row.billingCycle,
        startDate: row.startDate,
        status: row.status,
        endedAt: endedAt(row),
        autoRenew: finished ? false : row.autoRenew,
        trialEndsAt: row.trialEndsAt,
        categorySlug: categorySlugOf(category.slug),
        categoryName: categoryNameOf(category.slug, category.name),
        amountKind: row.amountKind,
        monthlyAmounts: countedMonthlyAmounts(
          row.monthlyAmounts,
          resolved.amountMinor,
          counted,
        ),
        installmentFinished: finished,
        installmentCount: row.installmentCount,
        installmentPaid: row.installmentPaid,
        nextRenewalDate: row.nextRenewalDate,
      };
    });

    const priceHistory: PriceHistoryEntry[] = rows.flatMap((row) => {
      const share = countedById.get(row.id) ?? {
        full: row.priceMinor,
        counted: row.priceMinor,
      };
      return row.priceHistory.map((entry) => ({
        subscriptionId: row.id,
        oldPriceMinor: countedHistoryPrice(
          entry.oldPriceMinor,
          share.full,
          share.counted,
        ),
        newPriceMinor: countedHistoryPrice(
          entry.newPriceMinor,
          share.full,
          share.counted,
        ),
        oldBillingCycle: entry.oldBillingCycle,
        newBillingCycle: entry.newBillingCycle,
        changedAt: entry.changedAt,
      }));
    });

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
