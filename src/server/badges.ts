import "server-only";

import {
  badgesEarnedFromActions,
  isBadgeKey,
  type BadgeKey,
} from "@/lib/badges";
import { isUniqueConstraintError } from "@/lib/unique-create";
import { prisma } from "@/server/db";

export async function awardBadge(
  userId: string,
  badgeKey: BadgeKey,
): Promise<void> {
  if (!isBadgeKey(badgeKey)) {
    return;
  }

  try {
    await prisma.userBadge.create({
      data: { userId, badgeKey },
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }
  }
}

/** Mevcut kayıtlardan hak edilen rozetleri bir kez yazar. */
export async function syncBadgesFromActions(userId: string): Promise<BadgeKey[]> {
  const [
    subscriptionCount,
    cancelledCount,
    usageLogCount,
    successfulInviteCount,
    settings,
    existing,
  ] = await Promise.all([
    prisma.subscription.count({ where: { userId } }),
    prisma.subscription.count({ where: { userId, status: "CANCELLED" } }),
    prisma.usageLog.count({ where: { subscription: { userId } } }),
    prisma.inviteReward.count({ where: { inviterId: userId } }),
    prisma.userSettings.findUnique({
      where: { userId },
      select: { monthlyBudgetMinor: true },
    }),
    prisma.userBadge.findMany({
      where: { userId },
      select: { badgeKey: true },
    }),
  ]);

  const earned = badgesEarnedFromActions({
    subscriptionCount,
    cancelledCount,
    usageLogCount,
    successfulInviteCount,
    hasBudget: (settings?.monthlyBudgetMinor ?? 0) > 0,
  });

  const have = new Set(existing.map((row) => row.badgeKey));
  for (const key of earned) {
    if (!have.has(key)) {
      await awardBadge(userId, key);
    }
  }

  return earned;
}

export async function listOwnBadges(userId: string) {
  await syncBadgesFromActions(userId);
  return prisma.userBadge.findMany({
    where: { userId },
    select: { badgeKey: true, awardedAt: true },
    orderBy: { awardedAt: "asc" },
  });
}
