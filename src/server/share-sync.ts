import "server-only";

import { splitShares, type ShareMode } from "@/lib/split";
import { prisma } from "@/server/db";

export async function refreshSharedShares(
  subscriptionId: string,
  userId: string,
): Promise<void> {
  const subscription = await prisma.subscription.findFirst({
    where: { id: subscriptionId, userId },
    select: {
      id: true,
      priceMinor: true,
      isShared: true,
      shareMode: true,
      sharedMembers: {
        select: {
          id: true,
          name: true,
          shareMinor: true,
          sharePercent: true,
        },
      },
    },
  });

  if (
    !subscription ||
    !subscription.isShared ||
    subscription.sharedMembers.length === 0
  ) {
    return;
  }

  const mode = subscription.shareMode as ShareMode;
  if (mode === "AMOUNT") {
    return;
  }

  const ownerPercent =
    mode === "PERCENT"
      ? 100 -
        subscription.sharedMembers.reduce(
          (sum, member) => sum + (member.sharePercent ?? 0),
          0,
        )
      : undefined;

  const split = splitShares({
    totalMinor: subscription.priceMinor,
    mode,
    ownerPercent,
    members: subscription.sharedMembers.map((member) => ({
      name: member.name,
      amountMinor: member.shareMinor,
      percent: member.sharePercent ?? undefined,
    })),
  });

  if (!split.ok) {
    return;
  }

  await prisma.$transaction(
    subscription.sharedMembers.map((member, index) =>
      prisma.sharedMember.update({
        where: { id: member.id },
        data: {
          shareMinor: split.members[index]?.shareMinor ?? member.shareMinor,
        },
      }),
    ),
  );
}