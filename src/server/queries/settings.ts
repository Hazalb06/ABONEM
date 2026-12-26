import "server-only";

import { cache } from "react";

import { prisma } from "@/server/db";

export const getUserSettings = cache(async (userId: string) => {
  return prisma.userSettings.findUnique({
    where: { userId },
    select: {
      defaultCurrency: true,
      monthlyBudgetMinor: true,
      isStudent: true,
      countOwnShareOnly: true,
      notifyRenewals: true,
      notifyPriceChanges: true,
      notifyEmail: true,
      reminderDaysBefore: true,
      locale: true,
    },
  });
});
