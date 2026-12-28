import "server-only";

import { GIFT_PROVIDER } from "@/lib/admin-gift";
import { prisma } from "@/server/db";

const GIFT_LIST_TAKE = 50;

export async function findUserByEmailForAdmin(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      plan: {
        select: {
          plan: true,
          status: true,
          currentPeriodEnd: true,
          provider: true,
          providerRef: true,
          interval: true,
          cancelAtPeriodEnd: true,
        },
      },
    },
  });
}

export async function listGiftPremiums() {
  const now = new Date();
  const [plans, grants] = await Promise.all([
    prisma.userPlan.findMany({
      where: {
        plan: "PREMIUM",
        provider: GIFT_PROVIDER,
        currentPeriodEnd: { gt: now },
        status: { in: ["ACTIVE", "TRIALING"] },
      },
      orderBy: { currentPeriodEnd: "asc" },
      take: GIFT_LIST_TAKE,
      select: {
        userId: true,
        currentPeriodEnd: true,
        user: { select: { email: true, name: true } },
      },
    }),
    prisma.premiumGiftGrant.findMany({
      orderBy: { createdAt: "desc" },
      take: GIFT_LIST_TAKE,
      select: {
        id: true,
        duration: true,
        periodEnd: true,
        kind: true,
        createdAt: true,
        revokedAt: true,
        recipient: { select: { email: true } },
        grantedBy: { select: { email: true } },
      },
    }),
  ]);

  return { plans, grants };
}
