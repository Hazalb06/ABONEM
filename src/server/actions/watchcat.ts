"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { istanbulTodayUtc } from "@/lib/calc";
import { currentMonthKey } from "@/lib/history";
import { subscriptionIdSchema } from "@/lib/subscription";
import { shouldAskMonthlyUsage, wastedMinorForAnswer } from "@/lib/watchcat";
import { isUniqueConstraintError } from "@/lib/unique-create";
import { awardBadge } from "@/server/badges";
import { prisma } from "@/server/db";
import { monthlyAskCostMinor } from "@/server/queries/watchcat";
import { requireUser } from "@/server/session";

const answerSchema = z.object({
  subscriptionId: subscriptionIdSchema,
  opened: z.boolean(),
});

export type WatchcatActionState = {
  error?: string;
  success?: string;
  wastedMinor?: number;
};

export async function answerMonthlyUsage(
  input: unknown,
): Promise<WatchcatActionState> {
  const user = await requireUser();
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Cevabı kaydedemedim. Lütfen tekrar dene." };
  }

  const subscription = await prisma.subscription.findFirst({
    where: { id: parsed.data.subscriptionId, userId: user.id },
    select: { id: true, status: true, isMandatory: true },
  });
  if (!subscription) {
    return { error: "Abonelik bulunamadı." };
  }
  if (
    !shouldAskMonthlyUsage({
      status: subscription.status,
      isMandatory: subscription.isMandatory,
    })
  ) {
    return { error: "Bu ödeme için aylık soru sorulmaz." };
  }

  const monthKey = currentMonthKey();
  const cost = parsed.data.opened
    ? 0
    : ((await monthlyAskCostMinor(user.id, subscription.id)) ?? 0);
  const wastedMinor = wastedMinorForAnswer({
    opened: parsed.data.opened,
    monthlyCostMinor: cost,
  });

  try {
    await prisma.monthlyUsageAsk.create({
      data: {
        userId: user.id,
        subscriptionId: subscription.id,
        monthKey,
        opened: parsed.data.opened,
        wastedMinor,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { success: "Bu ayın cevabı zaten kayıtlı." };
    }
    throw error;
  }

  if (parsed.data.opened) {
    try {
      await prisma.usageLog.create({
        data: {
          subscriptionId: subscription.id,
          usedAt: istanbulTodayUtc(),
        },
      });
      await awardBadge(user.id, "kullanim-takipcisi");
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }
  }

  revalidatePath("/panel");
  revalidatePath("/kar-zarar");
  return {
    success: parsed.data.opened
      ? "Tamam, bu ay kullandığını yazdım."
      : "Bu ay açmadığın için boşa giden parayı yazdım.",
    wastedMinor,
  };
}
