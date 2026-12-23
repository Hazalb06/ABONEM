import "server-only";

import { prisma } from "@/server/db";

export type NotificationItem = {
  id: string;
  title: string;
  body: string | null;
  readAt: Date | null;
  createdAt: Date;
  subscriptionId: string | null;
};

export async function getNotificationInbox(userId: string): Promise<{
  unreadCount: number;
  items: NotificationItem[];
}> {
  const [unreadCount, items] = await Promise.all([
    prisma.notification.count({
      where: { userId, readAt: null },
    }),
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        title: true,
        body: true,
        readAt: true,
        createdAt: true,
        subscriptionId: true,
      },
    }),
  ]);

  return { unreadCount, items };
}
