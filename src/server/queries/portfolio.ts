import "server-only";

import { categoryNameOf, categorySlugOf } from "@/lib/category-chart";
import type { CurrencyCode } from "@/lib/calc";
import type { HistorySubscription, PriceHistoryEntry } from "@/lib/history";
import { addUtcDays } from "@/lib/reminders";
import { countedMonthlyAmounts } from "@/lib/split";
import { subscriptionCategory } from "@/lib/subscription";
import { resolveMonthlyUsage } from "@/lib/usage";
import type { CatalogPlanHint, ValueInput } from "@/lib/value";
import { prisma } from "@/server/db";
import { getCatalog } from "@/server/queries/catalog";
import {
  countedHistoryPrice,
  countedSubscriptionPrice,
  getCountOwnShareOnly,
} from "@/server/queries/own-share";
import { getUsageSnapshots, snapshotFor } from "@/server/queries/usage";
import {
  currentPaymentMonthKey,
  isInstallmentFinished,
  resolveMonthAmount,
} from "@/lib/payment";

const portfolioSelect = {
  id: true,
  customName: true,
  planName: true,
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
  notes: true,
  paymentLabel: true,
  serviceId: true,
  sharedMembers: { select: { shareMinor: true, name: true } },
  service: {
    select: {
      slug: true,
      name: true,
      category: { select: { slug: true, name: true } },
    },
  },
  category: { select: { slug: true, name: true } },
  amountKind: true,
  isMandatory: true,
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

  const lastDay = addUtcDays(row.nextRenewalDate, -1);
  return stoppedAt && stoppedAt.getTime() < lastDay.getTime()
    ? stoppedAt
    : lastDay;
}

export type PortfolioRow = {
  id: string;
  displayName: string;
  catalogServiceName: string | null;
  serviceId: string | null;
  serviceSlug: string | null;
  categorySlug: string;
  planName: string;
  /** Katalogdaki plan adı; kullanıcının yazdığı ad modele gitmez. */
  catalogPlan: string | null;
  priceMinor: number;
  countedMinor: number;
  currency: CurrencyCode;
  billingCycle: HistorySubscription["billingCycle"];
  status: HistorySubscription["status"];
  startDate: Date;
  nextRenewalDate: Date;
  notes: string | null;
  paymentLabel: string | null;
  isShared: boolean;
  plans: CatalogPlanHint[];
};

export async function loadPortfolio(userId: string, now: Date = new Date()) {
  const [rows, snapshots, catalog, countOwnShareOnly] = await Promise.all([
    prisma.subscription.findMany({
      where: { userId },
      select: portfolioSelect,
      orderBy: { startDate: "asc" },
    }),
    getUsageSnapshots(userId, now),
    getCatalog(),
    getCountOwnShareOnly(userId),
  ]);

  const plansByService = new Map<string, CatalogPlanHint[]>(
    catalog.services.map((service) => [
      service.id,
      service.plans.map((plan) => ({
        name: plan.name,
        priceMinor: plan.priceMinor,
        currency: plan.currency,
        billingCycle: plan.billingCycle,
        maxMembers: plan.maxMembers,
        isStudent: plan.isStudent,
        checkedAt: plan.checkedAt,
      })),
    ]),
  );

  const countedById = new Map<string, { full: number; counted: number }>();
  const historySubs: HistorySubscription[] = [];
  const valueInputs: ValueInput[] = [];
  const items: PortfolioRow[] = [];

  for (const row of rows) {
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
    const displayName = row.customName ?? row.service?.name ?? row.planName;
    const snapshot = snapshotFor(snapshots, row.id);
    const usage = resolveMonthlyUsage({
      checkInCount30: snapshot.checkInCount30,
      fullWindow: snapshot.fullWindow,
      frequency: snapshot.frequency,
    });

    historySubs.push({
      id: row.id,
      priceMinor: counted,
      currency: row.currency as CurrencyCode,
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
    });

    if (row.status === "ACTIVE" || row.status === "TRIAL") {
      valueInputs.push({
        id: row.id,
        name: displayName,
        serviceSlug: row.service?.slug ?? null,
        categorySlug: category.slug,
        planName: row.planName,
        priceMinor: counted,
        currency: row.currency as CurrencyCode,
        billingCycle: row.billingCycle,
        status: row.status,
        autoRenew: row.autoRenew,
        usageCount: usage.count,
        frequency: snapshot.frequency,
        importance: snapshot.importance,
        lastUsedAt: snapshot.lastUsedAt,
        checkInCount30: snapshot.checkInCount30,
        plans: row.serviceId ? (plansByService.get(row.serviceId) ?? []) : [],
        alreadyShared: row.isShared && row.sharedMembers.length > 0,
        isMandatory: row.isMandatory,
      });
    }

    items.push({
      id: row.id,
      displayName,
      catalogServiceName: row.service?.name ?? null,
      serviceId: row.serviceId,
      serviceSlug: row.service?.slug ?? null,
      categorySlug: category.slug,
      planName: row.planName,
      catalogPlan: (row.serviceId
        ? (plansByService.get(row.serviceId) ?? [])
        : []
      ).some((plan) => plan.name === row.planName)
        ? row.planName
        : null,
      priceMinor: row.priceMinor,
      countedMinor: counted,
      currency: row.currency as CurrencyCode,
      billingCycle: row.billingCycle,
      status: row.status,
      startDate: row.startDate,
      nextRenewalDate: row.nextRenewalDate,
      notes: row.notes,
      paymentLabel: row.paymentLabel,
      isShared: row.isShared,
      plans: row.serviceId ? (plansByService.get(row.serviceId) ?? []) : [],
    });
  }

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

  return {
    items,
    historySubs,
    priceHistory,
    valueInputs,
    countOwnShareOnly,
    catalog,
  };
}
