import "server-only";

import { toIsoDateUtc } from "@/lib/calc";
import { categoryNameOf } from "@/lib/category-chart";
import { csvAmount, csvDelimiter, toCsv } from "@/lib/csv";
import {
  buildUserDataExport,
  type ExportSubscription,
} from "@/lib/export-data";
import { planLabel, type Translator } from "@/lib/i18n/translate";
import { CYCLE_LABELS, STATUS_LABELS } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { loadPortfolio } from "@/server/queries/portfolio";
import { getUserSettings } from "@/server/queries/settings";

export async function buildSubscriptionsCsv(
  userId: string,
  t: Translator,
): Promise<string> {
  const portfolio = await loadPortfolio(userId);
  return toCsv(
    [
      t("Abonelik"),
      t("Plan"),
      t("Tutar"),
      t("Para birimi"),
      t("Ödeme döngüsü"),
      t("Durum"),
      t("Kategori"),
      t("Sonraki yenileme"),
    ],
    portfolio.items.map((item) => [
      item.displayName,
      planLabel(t, item.planName),
      csvAmount(item.priceMinor, t.locale),
      item.currency,
      t(CYCLE_LABELS[item.billingCycle]),
      t(STATUS_LABELS[item.status]),
      t(categoryNameOf(item.categorySlug)),
      toIsoDateUtc(item.nextRenewalDate),
    ]),
    csvDelimiter(t.locale),
  );
}

/** Kullanıcıya ait kalan kayıtlar; ödeme sağlayıcı kodları bilerek alınmaz. */
async function getOtherRecords(userId: string) {
  const [
    usageEstimates,
    priceHistory,
    sharedMembers,
    plan,
    payments,
    insights,
    pushSubscriptions,
  ] = await Promise.all([
    prisma.usageEstimate.findMany({
      where: { subscription: { userId } },
      select: { subscriptionId: true, frequency: true, importance: true },
    }),
    prisma.priceHistory.findMany({
      where: { subscription: { userId } },
      select: {
        subscriptionId: true,
        oldPriceMinor: true,
        newPriceMinor: true,
        oldBillingCycle: true,
        newBillingCycle: true,
        changedAt: true,
      },
      orderBy: { changedAt: "asc" },
    }),
    prisma.sharedMember.findMany({
      where: { subscription: { userId } },
      select: {
        subscriptionId: true,
        name: true,
        shareMinor: true,
        sharePercent: true,
        payments: { select: { periodDate: true, isPaid: true } },
      },
    }),
    prisma.userPlan.findUnique({
      where: { userId },
      select: {
        plan: true,
        status: true,
        interval: true,
        currentPeriodEnd: true,
        cancelAtPeriodEnd: true,
        trialUsed: true,
      },
    }),
    prisma.paymentCheckout.findMany({
      where: { userId },
      select: {
        interval: true,
        amountMinor: true,
        studentDiscount: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.aiInsight.findMany({
      where: { userId },
      select: { payload: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.pushSubscription.findMany({
      where: { userId },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return {
    usageEstimates,
    priceHistory,
    sharedMembers,
    plan,
    payments,
    insights,
    pushSubscriptions,
  };
}

export async function buildOwnJsonExport(userId: string) {
  const [user, settings, portfolio, usageLogs, notifications, records] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true },
      }),
      getUserSettings(userId),
      loadPortfolio(userId),
      prisma.usageLog.findMany({
        where: { subscription: { userId } },
        select: { subscriptionId: true, usedAt: true },
        orderBy: { usedAt: "asc" },
      }),
      prisma.notification.findMany({
        where: { userId },
        select: {
          type: true,
          title: true,
          body: true,
          readAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      getOtherRecords(userId),
    ]);

  if (!user) {
    return null;
  }

  const subscriptions: ExportSubscription[] = portfolio.items.map((item) => ({
    id: item.id,
    name: item.displayName,
    planName: item.planName,
    priceMinor: item.priceMinor,
    currency: item.currency,
    billingCycle: item.billingCycle,
    status: item.status,
    startDate: toIsoDateUtc(item.startDate),
    nextRenewalDate: toIsoDateUtc(item.nextRenewalDate),
    category: item.categorySlug,
    notes: item.notes,
    paymentLabel: item.paymentLabel,
    isShared: item.isShared,
  }));

  return buildUserDataExport({
    exportedAt: new Date().toISOString(),
    name: user.name,
    email: user.email,
    settings: settings
      ? {
          defaultCurrency: settings.defaultCurrency,
          monthlyBudgetMinor: settings.monthlyBudgetMinor,
          isStudent: settings.isStudent,
          countOwnShareOnly: settings.countOwnShareOnly,
          locale: settings.locale,
          notifyRenewals: settings.notifyRenewals,
          notifyPriceChanges: settings.notifyPriceChanges,
          notifyEmail: settings.notifyEmail,
          reminderDaysBefore: settings.reminderDaysBefore,
        }
      : null,
    subscriptions,
    usageLogs: usageLogs.map((row) => ({
      subscriptionId: row.subscriptionId,
      usedAt: toIsoDateUtc(row.usedAt),
    })),
    notifications: notifications.map((row) => ({
      type: row.type,
      title: row.title,
      body: row.body,
      readAt: row.readAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    })),
    ...records,
  });
}
