import "server-only";

import { sendNotification, setVapidDetails, WebPushError } from "web-push";

import { isGonePushStatus, vapidPublicKey } from "@/lib/push";
import { prisma } from "@/server/db";

export type PushPayload = {
  title: string;
  body: string;
  url: string;
};

function vapidPrivateKey(): string | null {
  const key = process.env.VAPID_PRIVATE_KEY?.trim();
  return key ? key : null;
}

export function canSendPush(): boolean {
  return Boolean(vapidPublicKey() && vapidPrivateKey());
}

function vapidSubject(): string {
  const from = process.env.EMAIL_FROM ?? "";
  const match = from.match(/<([^>]+)>/);
  const email = match?.[1] ?? (from.includes("@") ? from : null);
  return email ? `mailto:${email}` : "mailto:bildirim@abonem.local";
}

function ensureVapid(): boolean {
  const publicKey = vapidPublicKey();
  const privateKey = vapidPrivateKey();
  if (!publicKey || !privateKey) {
    return false;
  }
  setVapidDetails(vapidSubject(), publicKey, privateKey);
  return true;
}

export async function sendPushToUser(
  userId: string,
  payload: PushPayload,
): Promise<number> {
  if (!ensureVapid()) {
    return 0;
  }

  const rows = await prisma.pushSubscription.findMany({
    where: { userId },
    select: { id: true, endpoint: true, p256dh: true, auth: true },
  });

  let sent = 0;
  for (const row of rows) {
    try {
      await sendNotification(
        {
          endpoint: row.endpoint,
          keys: { p256dh: row.p256dh, auth: row.auth },
        },
        JSON.stringify(payload),
      );
      sent += 1;
    } catch (error) {
      const status =
        error instanceof WebPushError
          ? error.statusCode
          : typeof error === "object" &&
              error !== null &&
              "statusCode" in error &&
              typeof error.statusCode === "number"
            ? error.statusCode
            : 0;
      if (isGonePushStatus(status)) {
        await prisma.pushSubscription.delete({ where: { id: row.id } });
      }
    }
  }
  return sent;
}
