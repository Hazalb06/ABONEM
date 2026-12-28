import "server-only";

import {
  advanceRenewalToFuture,
  istanbulTodayUtc,
  renewalAnchorDay,
} from "@/lib/calc";
import { reminderEmailHtml, reminderEmailText } from "@/lib/email-template";
import {
  collectDueReminders,
  expiredStatus,
  notificationDedupeKey,
  normalizeReminderDays,
  type ReminderSubscription,
} from "@/lib/reminders";
import { createUnsubscribeToken } from "@/lib/unsubscribe-token";
import { prisma } from "@/server/db";
import { canSendEmail, sendAppEmail } from "@/server/email";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getTranslator, getUserLocales } from "@/server/i18n";
import { canSendPush, sendPushToUser } from "@/server/push";
import {
  currentPaymentMonthKey,
  installmentPaidAfterAdvance,
  isInstallmentFinished,
  resolveMonthAmount,
} from "@/lib/payment";

type QueuedEmail = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

function displayName(item: {
  customName: string | null;
  planName: string;
  service: { name: string } | null;
}): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

function appUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

function signingSecret(): string | null {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (secret && secret.length >= 32) {
    return secret;
  }
  return null;
}

export async function runReminderJob(now: Date = new Date()): Promise<{
  created: number;
  emailed: number;
  pushed: number;
  advanced: number;
  expired: number;
  skippedDuplicates: number;
}> {
  const today = istanbulTodayUtc(now);

  const rows = await prisma.subscription.findMany({
    where: {
      status: { in: ["ACTIVE", "TRIAL", "PAUSED"] },
    },
    select: {
      id: true,
      userId: true,
      customName: true,
      planName: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      startDate: true,
      nextRenewalDate: true,
      status: true,
      trialEndsAt: true,
      autoRenew: true,
      installmentCount: true,
      installmentPaid: true,
      resumeDate: true,
      pauseNote: true,
      amountKind: true,
      service: { select: { name: true } },
      monthlyAmounts: { select: { monthKey: true, amountMinor: true } },
      user: {
        select: {
          email: true,
          settings: {
            select: {
              notifyRenewals: true,
              notifyEmail: true,
              reminderDaysBefore: true,
            },
          },
        },
      },
    },
  });

  let expired = 0;
  for (const row of rows) {
    const nextStatus = expiredStatus(row, now);
    if (!nextStatus) {
      continue;
    }
    await prisma.subscription.update({
      where: { id: row.id },
      data: { status: nextStatus },
    });
    row.status = nextStatus;
    expired += 1;
  }

  const byUser = new Map<
    string,
    {
      email: string;
      notifyRenewals: boolean;
      notifyEmail: boolean;
      reminderDaysBefore: number;
      items: ReminderSubscription[];
    }
  >();

  for (const row of rows) {
    const current = byUser.get(row.userId) ?? {
      email: row.user.email,
      notifyRenewals: row.user.settings?.notifyRenewals ?? true,
      notifyEmail: row.user.settings?.notifyEmail ?? true,
      reminderDaysBefore: normalizeReminderDays(
        row.user.settings?.reminderDaysBefore ?? 3,
      ),
      items: [],
    };
    const resolved = resolveMonthAmount({
      amountKind: row.amountKind,
      priceMinor: row.priceMinor,
      monthlyAmounts: row.monthlyAmounts,
      monthKey: currentPaymentMonthKey(now),
    });
    current.items.push({
      id: row.id,
      name: displayName(row),
      priceMinor: resolved.amountMinor,
      currency: row.currency,
      billingCycle: row.billingCycle,
      startDate: row.startDate,
      nextRenewalDate: row.nextRenewalDate,
      status: row.status,
      trialEndsAt: row.trialEndsAt,
      autoRenew: row.autoRenew,
      installmentCount: row.installmentCount,
      installmentPaid: row.installmentPaid,
      resumeDate: row.resumeDate,
      pauseNote: row.pauseNote,
    });
    byUser.set(row.userId, current);
  }

  const locales = await getUserLocales();
  let created = 0;
  let skippedDuplicates = 0;
  let pushed = 0;
  const queued: QueuedEmail[] = [];
  const secret = signingSecret();
  const pushReady = canSendPush();

  for (const [userId, group] of byUser) {
    const t = await getTranslator(locales.get(userId) ?? DEFAULT_LOCALE);
    const due = collectDueReminders({
      subscriptions: group.items,
      reminderDaysBefore: group.reminderDaysBefore,
      notifyRenewals: group.notifyRenewals,
      now,
      t,
    });

    if (due.length === 0) {
      continue;
    }

    const existing = await prisma.notification.findMany({
      where: {
        userId,
        subscriptionId: { in: due.map((item) => item.subscriptionId) },
        scheduledFor: { in: due.map((item) => item.scheduledFor) },
      },
      select: {
        subscriptionId: true,
        type: true,
        scheduledFor: true,
      },
    });

    const seen = new Set(
      existing
        .filter(
          (item) => item.subscriptionId !== null && item.scheduledFor !== null,
        )
        .map((item) =>
          notificationDedupeKey({
            subscriptionId: item.subscriptionId!,
            type: item.type,
            scheduledFor: item.scheduledFor!,
          }),
        ),
    );

    for (const reminder of due) {
      const key = notificationDedupeKey(reminder);
      if (seen.has(key)) {
        skippedDuplicates += 1;
        continue;
      }

      try {
        await prisma.notification.create({
          data: {
            userId,
            subscriptionId: reminder.subscriptionId,
            type: reminder.type,
            title: reminder.title,
            body: reminder.body,
            scheduledFor: reminder.scheduledFor,
          },
        });
        created += 1;
        seen.add(key);
      } catch {
        skippedDuplicates += 1;
        continue;
      }

      if (group.notifyRenewals && pushReady) {
        try {
          pushed += await sendPushToUser(userId, {
            title: reminder.title,
            body: reminder.body,
            url: "/takvim",
          });
        } catch {
          // Push gitmese de e-posta gönderilir.
        }
      }

      if (
        group.notifyRenewals &&
        group.notifyEmail &&
        secret &&
        canSendEmail()
      ) {
        const token = createUnsubscribeToken(userId, secret);
        const unsubscribeUrl = `${appUrl()}/bildirim-kapat?token=${encodeURIComponent(token)}`;
        queued.push({
          to: group.email,
          subject: reminder.title,
          text: reminderEmailText({
            title: reminder.title,
            body: reminder.body,
            unsubscribeUrl,
            t,
          }),
          html: reminderEmailHtml({
            title: reminder.title,
            body: reminder.body,
            unsubscribeUrl,
            t,
          }),
        });
      }
    }
  }

  let emailed = 0;
  for (const message of queued) {
    try {
      const sent = await sendAppEmail(message);
      if (sent) {
        emailed += 1;
      }
    } catch {
      // Bildirim kaydı durur; e-posta bir sonraki denemede kopyalanmaz.
    }
  }

  const stale = rows.filter(
    (row) =>
      row.autoRenew &&
      (row.status === "ACTIVE" || row.status === "TRIAL") &&
      row.nextRenewalDate.getTime() < today.getTime() &&
      !isInstallmentFinished({
        installmentCount: row.installmentCount,
        installmentPaid: row.installmentPaid,
      }),
  );

  let advanced = 0;
  for (const row of stale) {
    const next = advanceRenewalToFuture(
      row.nextRenewalDate,
      row.billingCycle,
      now,
      renewalAnchorDay(row.startDate, row.nextRenewalDate),
    );
    if (next.getTime() === row.nextRenewalDate.getTime()) {
      continue;
    }
    const installmentCount = row.installmentCount;
    const nextPaid = installmentPaidAfterAdvance({
      installmentCount,
      installmentPaid: row.installmentPaid,
      previousRenewalDate: row.nextRenewalDate,
      nextRenewalDate: next,
      billingCycle: row.billingCycle,
      anchorDay: renewalAnchorDay(row.startDate, row.nextRenewalDate),
    });
    const finished =
      installmentCount !== null && nextPaid >= installmentCount;

    const updated = await prisma.subscription.updateMany({
      where: {
        id: row.id,
        nextRenewalDate: row.nextRenewalDate,
        installmentPaid: row.installmentPaid,
      },
      data: {
        nextRenewalDate: next,
        installmentPaid: installmentCount === null ? row.installmentPaid : nextPaid,
        autoRenew: finished ? false : row.autoRenew,
      },
    });
    if (updated.count === 0) {
      continue;
    }
    advanced += 1;
  }

  return { created, emailed, pushed, advanced, expired, skippedDuplicates };
}
