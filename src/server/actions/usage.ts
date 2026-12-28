"use server";

import { revalidatePath } from "next/cache";

import { firstZodError } from "@/lib/subscription";
import {
  checkInSchema,
  isTrackableStatus,
  resolveCheckInDate,
  usageEstimateSchema,
  weeklySurveySchema,
} from "@/lib/usage";
import { prisma } from "@/server/db";
import { RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { consumeRateLimit } from "@/server/rate-limit";
import { requireUser } from "@/server/session";
import { awardBadge } from "@/server/badges";

export type UsageActionState = {
  error?: string;
  success?: string;
  alreadyCheckedIn?: boolean;
};

function refreshUsagePages(id?: string) {
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  revalidatePath("/kar-zarar");
  revalidatePath("/analiz/oneriler");
  if (id) {
    revalidatePath(`/abonelikler/${id}`);
  }
}

async function ownedTrackableSubscription(userId: string, id: string) {
  return prisma.subscription.findFirst({
    where: { id, userId },
    select: { id: true, status: true },
  });
}

async function writeCheckIn(
  subscriptionId: string,
  usedAt: Date,
): Promise<"created" | "exists"> {
  const existing = await prisma.usageLog.findFirst({
    where: { subscriptionId, usedAt },
    select: { id: true },
  });

  if (existing) {
    return "exists";
  }

  try {
    await prisma.usageLog.create({
      data: { subscriptionId, usedAt },
    });
    return "created";
  } catch (error) {
    const code =
      typeof error === "object" && error && "code" in error
        ? String(error.code)
        : "";
    if (code === "P2002") {
      return "exists";
    }
    throw error;
  }
}

export async function checkInToday(
  input: unknown,
): Promise<UsageActionState> {
  const user = await requireUser();

  if (!(await consumeRateLimit(`checkin:${user.id}`, 30, 60_000))) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  const parsed = checkInSchema.safeParse(input);
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const dateResult = resolveCheckInDate(parsed.data.usedOn);
  if (!dateResult.ok) {
    return { error: dateResult.error };
  }

  const subscription = await ownedTrackableSubscription(
    user.id,
    parsed.data.subscriptionId,
  );

  if (!subscription) {
    return { error: "Abonelik bulunamadı." };
  }

  if (!isTrackableStatus(subscription.status)) {
    return { error: "Bu abonelik için kullanım kaydı eklenemez." };
  }

  const result = await writeCheckIn(subscription.id, dateResult.date);
  if (result === "created") {
    await awardBadge(user.id, "kullanim-takipcisi");
  }
  refreshUsagePages(subscription.id);

  if (result === "exists") {
    return {
      success: "Bugün zaten kaydedildi.",
      alreadyCheckedIn: true,
    };
  }

  return { success: "Kullanım kaydedildi." };
}

export async function saveUsageEstimate(
  input: unknown,
): Promise<UsageActionState> {
  const user = await requireUser();

  if (!(await consumeRateLimit(`estimate:${user.id}`, 20, 60_000))) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  const parsed = usageEstimateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const subscription = await ownedTrackableSubscription(
    user.id,
    parsed.data.subscriptionId,
  );

  if (!subscription) {
    return { error: "Abonelik bulunamadı." };
  }

  await prisma.usageEstimate.upsert({
    where: { subscriptionId: subscription.id },
    create: {
      subscriptionId: subscription.id,
      frequency: parsed.data.frequency,
      importance: parsed.data.importance,
    },
    update: {
      frequency: parsed.data.frequency,
      importance: parsed.data.importance,
    },
  });

  refreshUsagePages(subscription.id);
  return { success: "Kullanım tercihin kaydedildi." };
}

export async function submitWeeklySurvey(
  input: unknown,
): Promise<UsageActionState> {
  const user = await requireUser();

  if (!(await consumeRateLimit(`weekly:${user.id}`, 10, 60_000))) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  const parsed = weeklySurveySchema.safeParse(input);
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const dateResult = resolveCheckInDate(undefined);
  if (!dateResult.ok) {
    return { error: dateResult.error };
  }

  const uniqueIds = [...new Set(parsed.data.subscriptionIds)];
  if (uniqueIds.length === 0) {
    return { success: "Bu hafta için kayıt güncellendi." };
  }

  const owned = await prisma.subscription.findMany({
    where: {
      userId: user.id,
      id: { in: uniqueIds },
      status: { in: ["ACTIVE", "TRIAL"] },
    },
    select: { id: true },
  });

  if (owned.length !== uniqueIds.length) {
    return { error: "Abonelik bulunamadı." };
  }

  for (const item of owned) {
    await writeCheckIn(item.id, dateResult.date);
  }

  refreshUsagePages();
  return { success: "Bu haftaki kullanımların kaydedildi." };
}
