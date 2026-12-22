import "server-only";

import { prisma } from "@/server/db";
import type { SubscriptionStatus } from "@/generated/prisma/enums";

const listSelect = {
  id: true,
  customName: true,
  planName: true,
  priceMinor: true,
  currency: true,
  billingCycle: true,
  nextRenewalDate: true,
  status: true,
  trialEndsAt: true,
  service: {
    select: {
      name: true,
      brandColor: true,
    },
  },
} as const;

export async function getOwnedSubscription(userId: string, id: string) {
  return prisma.subscription.findFirst({
    where: { id, userId },
    select: {
      id: true,
      planName: true,
      customName: true,
      status: true,
    },
  });
}

export async function listOwnedSubscriptions(
  userId: string,
  status?: SubscriptionStatus,
) {
  return prisma.subscription.findMany({
    where: {
      userId,
      ...(status ? { status } : {}),
    },
    select: listSelect,
    orderBy: { nextRenewalDate: "asc" },
  });
}

export async function getOwnedSubscriptionDetail(userId: string, id: string) {
  return prisma.subscription.findFirst({
    where: { id, userId },
    select: {
      id: true,
      serviceId: true,
      customName: true,
      planName: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      startDate: true,
      nextRenewalDate: true,
      status: true,
      trialEndsAt: true,
      autoRenew: true,
      paymentLabel: true,
      service: {
        select: {
          name: true,
          brandColor: true,
          cancelUrl: true,
          cancelSteps: true,
        },
      },
      priceHistory: {
        orderBy: { changedAt: "desc" },
        take: 8,
        select: {
          id: true,
          oldPriceMinor: true,
          newPriceMinor: true,
          changedAt: true,
        },
      },
    },
  });
}

export type SubscriptionListItem = Awaited<
  ReturnType<typeof listOwnedSubscriptions>
>[number];

export type SubscriptionDetail = NonNullable<
  Awaited<ReturnType<typeof getOwnedSubscriptionDetail>>
>;
