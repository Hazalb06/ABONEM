import "server-only";

import { prisma } from "@/server/db";
import { getUserFxRates } from "@/server/queries/fx";
import type { CalendarSubscription } from "@/lib/calendar";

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
  const [rows, rates] = await Promise.all([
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
        service: { select: { name: true, brandColor: true } },
      },
      orderBy: { nextRenewalDate: "asc" },
    }),
    getUserFxRates(userId),
  ]);

  return {
    subscriptions: rows.map((row) => ({
      id: row.id,
      name: displayName(row),
      brandColor: row.service?.brandColor ?? null,
      priceMinor: row.priceMinor,
      currency: row.currency,
      billingCycle: row.billingCycle,
      startDate: row.startDate,
      nextRenewalDate: row.nextRenewalDate,
      status: row.status,
      autoRenew: row.autoRenew,
    })),
    rates,
  };
}
