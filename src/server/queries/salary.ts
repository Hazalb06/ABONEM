import "server-only";

import { prisma } from "@/server/db";

/** Maaş yalnızca sahibinin sorgusunda okunur. */
export async function getOwnSalaryMinor(
  userId: string,
): Promise<number | null> {
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { monthlySalaryMinor: true },
  });
  return settings?.monthlySalaryMinor ?? null;
}

export async function getOwnMoneySound(userId: string): Promise<boolean> {
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { playMoneySound: true },
  });
  return settings?.playMoneySound ?? true;
}
