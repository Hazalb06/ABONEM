import "server-only";

import { cache } from "react";

import { istanbulTodayUtc } from "@/lib/calc";
import {
  isTrackableStatus,
  hasFullUsageWindow,
  resolveMonthlyUsage,
  usageWindowStart,
  weekStartMonday,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";
import { prisma } from "@/server/db";

export type UsageSnapshot = {
  subscriptionId: string;
  checkInCount30: number;
  fullWindow: boolean;
  lastUsedAt: Date | null;
  checkedInToday: boolean;
  usedThisWeek: boolean;
  frequency: UsageFrequencyValue | null;
  importance: number | null;
  usageCount: number;
};

export type WeeklySurveyItem = {
  id: string;
  name: string;
  brandColor: string | null;
  usedThisWeek: boolean;
};

function displayName(item: {
  customName: string | null;
  planName: string;
  service: { name: string } | null;
}): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export const getUsageSnapshots = cache(async function getUsageSnapshots(
  userId: string,
  now: Date = new Date(),
): Promise<Map<string, UsageSnapshot>> {
  const today = istanbulTodayUtc(now);
  const windowStart = usageWindowStart(now);
  const weekStart = weekStartMonday(now);

  const [recentCounts, allCounts, todayLogs, weekLogs, estimates] =
    await Promise.all([
      prisma.usageLog.groupBy({
        by: ["subscriptionId"],
        where: {
          subscription: { userId },
          usedAt: { gte: windowStart, lte: today },
        },
        _count: { _all: true },
      }),
      prisma.usageLog.groupBy({
        by: ["subscriptionId"],
        where: { subscription: { userId } },
        _min: { usedAt: true },
        _max: { usedAt: true },
      }),
      prisma.usageLog.findMany({
        where: {
          subscription: { userId },
          usedAt: today,
        },
        select: { subscriptionId: true },
      }),
      prisma.usageLog.findMany({
        where: {
          subscription: { userId },
          usedAt: { gte: weekStart, lte: today },
        },
        select: { subscriptionId: true },
      }),
      prisma.usageEstimate.findMany({
        where: { subscription: { userId } },
        select: {
          subscriptionId: true,
          frequency: true,
          importance: true,
        },
      }),
    ]);

  const recentMap = new Map(
    recentCounts.map((row) => [row.subscriptionId, row._count._all]),
  );
  const allMap = new Map(
    allCounts.map((row) => [
      row.subscriptionId,
      { firstUsedAt: row._min.usedAt, lastUsedAt: row._max.usedAt },
    ]),
  );
  const todaySet = new Set(todayLogs.map((row) => row.subscriptionId));
  const weekSet = new Set(weekLogs.map((row) => row.subscriptionId));
  const estimateMap = new Map(
    estimates.map((row) => [row.subscriptionId, row]),
  );

  const ids = new Set<string>([
    ...recentMap.keys(),
    ...allMap.keys(),
    ...estimateMap.keys(),
    ...todaySet,
    ...weekSet,
  ]);

  const snapshots = new Map<string, UsageSnapshot>();

  for (const subscriptionId of ids) {
    const all = allMap.get(subscriptionId);
    const estimate = estimateMap.get(subscriptionId);
    const checkInCount30 = recentMap.get(subscriptionId) ?? 0;
    const fullWindow = hasFullUsageWindow(all?.firstUsedAt ?? null, now);
    const frequency = estimate?.frequency ?? null;

    snapshots.set(subscriptionId, {
      subscriptionId,
      checkInCount30,
      fullWindow,
      lastUsedAt: all?.lastUsedAt ?? null,
      checkedInToday: todaySet.has(subscriptionId),
      usedThisWeek: weekSet.has(subscriptionId),
      frequency,
      importance: estimate?.importance ?? null,
      usageCount: resolveMonthlyUsage({
        checkInCount30,
        fullWindow,
        frequency,
      }).count,
    });
  }

  return snapshots;
});

export function snapshotFor(
  snapshots: Map<string, UsageSnapshot>,
  subscriptionId: string,
): UsageSnapshot {
  return (
    snapshots.get(subscriptionId) ?? {
      subscriptionId,
      checkInCount30: 0,
      fullWindow: false,
      lastUsedAt: null,
      checkedInToday: false,
      usedThisWeek: false,
      frequency: null,
      importance: null,
      usageCount: resolveMonthlyUsage({
        checkInCount30: 0,
        fullWindow: false,
        frequency: null,
      }).count,
    }
  );
}

export async function getWeeklySurveyItems(
  userId: string,
): Promise<WeeklySurveyItem[]> {
  const [rows, snapshots] = await Promise.all([
    prisma.subscription.findMany({
      where: {
        userId,
        status: { in: ["ACTIVE", "TRIAL"] },
      },
      select: {
        id: true,
        customName: true,
        planName: true,
        status: true,
        service: { select: { name: true, brandColor: true } },
      },
      orderBy: { nextRenewalDate: "asc" },
    }),
    getUsageSnapshots(userId),
  ]);

  return rows
    .filter((row) => isTrackableStatus(row.status as UsageStatus))
    .map((row) => ({
      id: row.id,
      name: displayName(row),
      brandColor: row.service?.brandColor ?? null,
      usedThisWeek: snapshotFor(snapshots, row.id).usedThisWeek,
    }));
}

export async function getOwnedUsageLogs(
  userId: string,
  subscriptionId: string,
  from: Date,
): Promise<Date[]> {
  const rows = await prisma.usageLog.findMany({
    where: {
      subscriptionId,
      subscription: { userId },
      usedAt: { gte: from },
    },
    select: { usedAt: true },
    orderBy: { usedAt: "asc" },
  });

  return rows.map((row) => row.usedAt);
}
