import "server-only";

import { prisma } from "@/server/db";

export async function getUserSettings(userId: string) {
  return prisma.userSettings.findUnique({
    where: { userId },
    select: {
      defaultCurrency: true,
      monthlyBudgetMinor: true,
      notifyRenewals: true,
      notifyPriceChanges: true,
      notifyEmail: true,
      reminderDaysBefore: true,
    },
  });
}
