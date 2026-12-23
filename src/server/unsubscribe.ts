import "server-only";

import { readUnsubscribeToken } from "@/lib/unsubscribe-token";
import { prisma } from "@/server/db";

export async function disableNotificationsByToken(
  token: string,
): Promise<boolean> {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    return false;
  }

  const userId = readUnsubscribeToken(token, secret);
  if (!userId) {
    return false;
  }

  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { userId: true },
  });
  if (!settings) {
    return false;
  }

  await prisma.userSettings.update({
    where: { userId },
    data: {
      notifyEmail: false,
      notifyRenewals: false,
    },
  });

  return true;
}
