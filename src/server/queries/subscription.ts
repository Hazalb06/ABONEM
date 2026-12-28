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
  categoryId: true,
  amountKind: true,
  isMandatory: true,
  installmentCount: true,
  installmentPaid: true,
  monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
  service: {
    select: {
      name: true,
      brandColor: true,
      category: { select: { slug: true, name: true } },
    },
  },
  category: { select: { slug: true, name: true } },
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
      categoryId: true,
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
      paymentCardId: true,
      paymentCard: { select: { id: true, name: true, expiryMonth: true } },
      notes: true,
      pauseNote: true,
      resumeDate: true,
      amountKind: true,
      isMandatory: true,
      installmentCount: true,
      installmentPaid: true,
      monthlyAmounts: {
        orderBy: { monthKey: "desc" },
        select: { monthKey: true, amountMinor: true },
      },
      isShared: true,
      shareMode: true,
      sharedMembers: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          shareMinor: true,
          sharePercent: true,
          payments: {
            select: { periodDate: true, isPaid: true },
          },
        },
      },
      service: {
        select: {
          name: true,
          brandColor: true,
          cancelUrl: true,
          cancelSteps: true,
          category: { select: { slug: true, name: true } },
        },
      },
      category: { select: { slug: true, name: true } },
      priceHistory: {
        orderBy: { changedAt: "desc" },
        take: 24,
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

/** Bir kez kaydedilen servis tekrar eklenmesin diye: servis → abonelik. */
export async function getOwnedServices(
  userId: string,
): Promise<Record<string, string>> {
  const rows = await prisma.subscription.findMany({
    where: {
      userId,
      serviceId: { not: null },
      status: { not: "CANCELLED" },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, serviceId: true },
  });

  return Object.fromEntries(
    rows.flatMap((row) => (row.serviceId ? [[row.serviceId, row.id]] : [])),
  );
}
