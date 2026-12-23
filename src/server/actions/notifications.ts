"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/server/db";
import { requireUser } from "@/server/session";

const notificationIdSchema = z.string().trim().min(8).max(64);

export async function markNotificationRead(id: string): Promise<void> {
  const user = await requireUser();
  const parsed = notificationIdSchema.safeParse(id);
  if (!parsed.success) {
    return;
  }

  await prisma.notification.updateMany({
    where: { id: parsed.data, userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/", "layout");
}

export async function markAllNotificationsRead(): Promise<void> {
  const user = await requireUser();

  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/", "layout");
}
