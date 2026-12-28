import "server-only";

import { currentMonthKey } from "@/lib/history";
import { monthlyCostBaseMinor } from "@/lib/usage";
import { shouldAskMonthlyUsage, monthStartUtcFromKey } from "@/lib/watchcat";
import { prisma } from "@/server/db";
import { getUserFxRates } from "@/server/queries/fx";
import {
  countedSubscriptionPrice,
  getCountOwnShareOnly,
} from "@/server/queries/own-share";
import { currentPaymentMonthKey, resolveMonthAmount } from "@/lib/payment";

export type MonthlyAskItem = {
  id: string;
  name: string;
  brandColor: string | null;
};

export type MonthlyAskResult = {
  pending: MonthlyAskItem[];
  wastedMinor: number;
};

function displayName(item: {
  customName: string | null;
  planName: string;
  service: { name: string } | null;
}): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export async function getMonthlyAskState(
  userId: string,
  now: Date = new Date(),
): Promise<MonthlyAskResult> {
  const monthKey = currentMonthKey(now);
  const monthStart = monthStartUtcFromKey(monthKey);
  const [rows, answers] = await Promise.all([
    prisma.subscription.findMany({
      where: { userId },
      select: {
        id: true,
        customName: true,
        planName: true,
        status: true,
        isMandatory: true,
        priceMinor: true,
        currency: true,
        billingCycle: true,
        amountKind: true,
        isShared: true,
        monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
        sharedMembers: { select: { shareMinor: true } },
        service: { select: { name: true, brandColor: true } },
      },
    }),
    prisma.monthlyUsageAsk.findMany({
      where: { userId, monthKey },
      select: { subscriptionId: true, wastedMinor: true },
    }),
  ]);

  const answered = new Set(answers.map((row) => row.subscriptionId));
  const usedThisMonth = monthStart
    ? new Set(
        (
          await prisma.usageLog.findMany({
            where: {
              subscription: { userId },
              usedAt: { gte: monthStart },
            },
            select: { subscriptionId: true },
          })
        ).map((row) => row.subscriptionId),
      )
    : new Set<string>();

  const pending: MonthlyAskItem[] = [];
  for (const row of rows) {
    if (
      !shouldAskMonthlyUsage({
        status: row.status,
        isMandatory: row.isMandatory,
      })
    ) {
      continue;
    }
    if (answered.has(row.id) || usedThisMonth.has(row.id)) {
      continue;
    }
    pending.push({
      id: row.id,
      name: displayName(row),
      brandColor: row.service?.brandColor ?? null,
    });
  }

  return {
    pending,
    wastedMinor: answers.reduce((sum, row) => sum + row.wastedMinor, 0),
  };
}

export async function monthlyAskCostMinor(
  userId: string,
  subscriptionId: string,
): Promise<number | null> {
  const [row, rates, countOwnShareOnly] = await Promise.all([
    prisma.subscription.findFirst({
      where: { id: subscriptionId, userId },
      select: {
        status: true,
        isMandatory: true,
        priceMinor: true,
        currency: true,
        billingCycle: true,
        amountKind: true,
        isShared: true,
        monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
        sharedMembers: { select: { shareMinor: true } },
      },
    }),
    getUserFxRates(userId),
    getCountOwnShareOnly(userId),
  ]);

  if (
    !row ||
    !shouldAskMonthlyUsage({
      status: row.status,
      isMandatory: row.isMandatory,
    })
  ) {
    return null;
  }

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

  return monthlyCostBaseMinor(
    {
      priceMinor: counted,
      currency: row.currency,
      billingCycle: row.billingCycle,
      status: row.status,
    },
    rates,
  );
}
