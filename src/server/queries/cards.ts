import "server-only";

import { prisma } from "@/server/db";

export async function listOwnedCards(userId: string) {
  return prisma.paymentCard.findMany({
    where: { userId },
    orderBy: { expiryMonth: "asc" },
    select: {
      id: true,
      name: true,
      expiryMonth: true,
      subscriptions: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { nextRenewalDate: "asc" },
        select: {
          id: true,
          customName: true,
          planName: true,
          status: true,
          service: { select: { name: true, brandColor: true } },
        },
      },
    },
  });
}

export async function getOwnedCard(userId: string, id: string) {
  return prisma.paymentCard.findFirst({
    where: { id, userId },
    select: {
      id: true,
      name: true,
      expiryMonth: true,
      subscriptions: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { nextRenewalDate: "asc" },
        select: {
          id: true,
          customName: true,
          planName: true,
          status: true,
          priceMinor: true,
          currency: true,
          service: { select: { name: true, brandColor: true } },
        },
      },
    },
  });
}

export async function listOwnedCardOptions(userId: string) {
  return prisma.paymentCard.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, expiryMonth: true },
  });
}
