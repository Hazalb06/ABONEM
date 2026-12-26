import "server-only";

import { cache } from "react";

import {
  featureAllowed,
  shouldExpirePlan,
  type PlanSnapshot,
  type PremiumFeature,
} from "@/lib/premium";
import { readOrCreateOnUniqueConflict } from "@/lib/unique-create";
import { prisma } from "@/server/db";

export type EntitlementUser = {
  id: string;
};

const FREE_SNAPSHOT: PlanSnapshot = {
  plan: "FREE",
  status: "ACTIVE",
  currentPeriodEnd: null,
  provider: null,
};

const PLAN_SELECT = {
  id: true,
  plan: true,
  status: true,
  currentPeriodEnd: true,
  provider: true,
  providerRef: true,
  interval: true,
  cancelAtPeriodEnd: true,
  trialUsed: true,
} as const;

function toSnapshot(row: {
  plan: PlanSnapshot["plan"];
  status: PlanSnapshot["status"];
  currentPeriodEnd: Date | null;
  provider?: string | null;
}): PlanSnapshot {
  return {
    plan: row.plan,
    status: row.status,
    currentPeriodEnd: row.currentPeriodEnd,
    provider: row.provider ?? null,
  };
}

/** Oturum kullanıcısının planı; istek boyunca tek sorgu. */
export const getUserPlan = cache(async (userId: string) => {
  const row = await readOrCreateOnUniqueConflict({
    read: () =>
      prisma.userPlan.findUnique({
        where: { userId },
        select: PLAN_SELECT,
      }),
    create: () =>
      prisma.userPlan.create({
        data: { userId },
        select: PLAN_SELECT,
      }),
  });

  if (!shouldExpirePlan(toSnapshot(row))) {
    return row;
  }

  return prisma.userPlan.update({
    where: { userId },
    data: {
      plan: "FREE",
      status: "EXPIRED",
      cancelAtPeriodEnd: false,
    },
    select: PLAN_SELECT,
  });
});

export async function hasFeature(
  user: EntitlementUser,
  feature: PremiumFeature,
): Promise<boolean> {
  const plan = await getUserPlan(user.id);
  return featureAllowed(toSnapshot(plan), feature);
}

export async function getPlanSnapshot(userId: string): Promise<PlanSnapshot> {
  const plan = await getUserPlan(userId);
  return toSnapshot(plan) ?? FREE_SNAPSHOT;
}
