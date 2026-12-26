import "server-only";

import { toIsoDateUtc } from "@/lib/calc";
import { toCsv } from "@/lib/csv";
import {
  buildUserDataExport,
  type ExportSubscription,
} from "@/lib/export-data";
import { prisma } from "@/server/db";
import { loadPortfolio } from "@/server/queries/portfolio";
import { getUserSettings } from "@/server/queries/settings";

export async function buildSubscriptionsCsv(userId: string): Promise<string> {
  const portfolio = await loadPortfolio(userId);
  return toCsv(
    [
      "Ad",
      "Plan",
      "Tutar",
      "Para birimi",
      "Döngü",
      "Durum",
      "Kategori",
      "Sonraki ödeme",
    ],
    portfolio.items.map((item) => [
      item.displayName,
      item.planName,
      String(item.priceMinor),
      item.currency,
      item.billingCycle,
      item.status,
      item.categorySlug,
      toIsoDateUtc(item.nextRenewalDate),
    ]),
  );
}

export async function buildOwnJsonExport(userId: string) {
  const [user, settings, portfolio, usageLogs, notifications] =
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
        select: { type: true, title: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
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
      createdAt: row.createdAt.toISOString(),
    })),
  });
}
