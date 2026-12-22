import "server-only";

import { prisma } from "@/server/db";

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
