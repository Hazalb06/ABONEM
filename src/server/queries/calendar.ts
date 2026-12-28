import "server-only";

import { prisma } from "@/server/db";
import { getUserFxRates } from "@/server/queries/fx";
import {
  countedSubscriptionPrice,
  getCountOwnShareOnly,
} from "@/server/queries/own-share";
import type { CalendarSubscription } from "@/lib/calendar";
import {
  currentPaymentMonthKey,
  isInstallmentFinished,
  resolveMonthAmount,
} from "@/lib/payment";

function displayName(item: {
  customName: string | null;
  planName: string;
  service: { name: string } | null;
}): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export async function getCalendarData(userId: string): Promise<{
  subscriptions: CalendarSubscription[];
  rates: Awaited<ReturnType<typeof getUserFxRates>>;
}> {
  const [rows, rates, countOwnShareOnly] = await Promise.all([
    prisma.subscription.findMany({
      where: {
        userId,
        status: { in: ["ACTIVE", "TRIAL"] },
      },
      select: {
        id: true,
        customName: true,
        planName: true,
        priceMinor: true,
        currency: true,
        billingCycle: true,
        startDate: true,
        nextRenewalDate: true,
        status: true,
        autoRenew: true,
        amountKind: true,
        installmentCount: true,
        installmentPaid: true,
        monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
        isShared: true,
        sharedMembers: { select: { shareMinor: true } },
        service: { select: { name: true, brandColor: true } },
      },
      orderBy: { nextRenewalDate: "asc" },
    }),
    getUserFxRates(userId),
    getCountOwnShareOnly(userId),
  ]);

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
        priceMinor: countedSubscriptionPrice({
          priceMinor: resolved.amountMinor,
          isShared: row.isShared,
          memberShareMinors: row.sharedMembers.map((member) => member.shareMinor),
          countOwnShareOnly,
        }),
        currency: row.currency,
        billingCycle: row.billingCycle,
        startDate: row.startDate,
        nextRenewalDate: row.nextRenewalDate,
        status: row.status,
        autoRenew: finished ? false : row.autoRenew,
        installmentCount: row.installmentCount,
        installmentPaid: row.installmentPaid,
      };
    }),
    rates,
  };
}
