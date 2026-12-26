import "server-only";

import { countedPriceMinor, scaleMinorByShare } from "@/lib/split";
import { prisma } from "@/server/db";

export async function getCountOwnShareOnly(userId: string): Promise<boolean> {
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { countOwnShareOnly: true },
  });
  return settings?.countOwnShareOnly ?? true;
}

export function countedSubscriptionPrice(options: {
  priceMinor: number;
  isShared: boolean;
  memberShareMinors: number[];
  countOwnShareOnly: boolean;
}): number {
  return countedPriceMinor(options);
}

export function countedHistoryPrice(
  amountMinor: number,
  fullPriceMinor: number,
  countedMinor: number,
): number {
  return scaleMinorByShare(amountMinor, fullPriceMinor, countedMinor);
}
