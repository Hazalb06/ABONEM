"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isVerifiedPriceDate } from "@/lib/price-catalog";
import { subscriptionIdSchema } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { getValuePageData } from "@/server/queries/value";
import { hasFeature } from "@/server/entitlements";
import { requireUser } from "@/server/session";
import { syncBudgetNotification } from "@/server/budget-alerts";
import { notifyPriceUpdated } from "@/server/price-alerts";
import { refreshSharedShares } from "@/server/share-sync";

const applySchema = z.object({
  subscriptionId: subscriptionIdSchema,
  action: z.enum(["CANCEL", "ON_DEMAND", "SHARE", "YEARLY"]),
});

export type ValueActionState = {
  error?: string;
  success?: string;
};

function refreshValuePages(id: string) {
  revalidatePath("/kar-zarar");
  revalidatePath("/abonelikler");
  revalidatePath(`/abonelikler/${id}`);
  revalidatePath("/panel");
  revalidatePath("/analiz");
  revalidatePath("/takvim");
}

export async function applyValueDecision(
  input: unknown,
): Promise<ValueActionState> {
  const user = await requireUser();
  const parsed = applySchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Abonelik bulunamadı." };
  }

  const report = await getValuePageData(user.id);
  const item = report.items.find(
    (entry) => entry.id === parsed.data.subscriptionId,
  );
  if (!item) {
    return { error: "Abonelik bulunamadı." };
  }

  const existing = await prisma.subscription.findFirst({
    where: { id: item.id, userId: user.id },
    select: {
      id: true,
      status: true,
      autoRenew: true,
      planName: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      serviceId: true,
      customName: true,
      service: { select: { name: true } },
    },
  });

  if (
    !existing ||
    (existing.status !== "ACTIVE" && existing.status !== "TRIAL")
  ) {
    return { error: "Abonelik bulunamadı." };
  }

  if (parsed.data.action === "CANCEL") {
    if (item.decision !== "CANCEL") {
      return { error: "Bu öneri artık geçerli değil." };
    }

    await prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: { status: "CANCELLED" },
    });
    refreshValuePages(existing.id);
    await syncBudgetNotification(user.id);
    return { success: "Abonelik iptal edildi olarak işaretlendi." };
  }

  if (parsed.data.action === "ON_DEMAND") {
    if (item.decision !== "ON_DEMAND") {
      return { error: "Bu öneri artık geçerli değil." };
    }

    await prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: { autoRenew: false },
    });
    refreshValuePages(existing.id);
    await syncBudgetNotification(user.id);
    return { success: "Otomatik yenileme kapatıldı." };
  }

  if (!existing.serviceId) {
    return { error: "Bu öneri artık geçerli değil." };
  }

  const catalog = await prisma.servicePlan.findFirst({
    where: {
      serviceId: existing.serviceId,
      name:
        parsed.data.action === "SHARE"
          ? item.shareOffer?.planName
          : item.yearlyOffer?.planName,
    },
    select: {
      name: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      priceUpdatedAt: true,
    },
  });

  if (parsed.data.action === "SHARE") {
    if (!(await hasFeature(user, "shared"))) {
      return { error: "Bu özellik Premium ile açılır." };
    }
    if (item.decision !== "SHARE" || !item.shareOffer || !catalog) {
      return { error: "Bu öneri artık geçerli değil." };
    }
  } else if (!item.yearlyOffer || !catalog) {
    return { error: "Bu öneri artık geçerli değil." };
  }

  if (
    !isVerifiedPriceDate(catalog.priceUpdatedAt) ||
    catalog.currency !== existing.currency
  ) {
    return { error: "Bu öneri artık geçerli değil." };
  }

  await prisma.$transaction([
    prisma.priceHistory.create({
      data: {
        subscriptionId: existing.id,
        oldPriceMinor: existing.priceMinor,
        newPriceMinor: catalog.priceMinor,
      },
    }),
    prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: {
        planName: catalog.name,
        priceMinor: catalog.priceMinor,
        currency: catalog.currency,
        billingCycle: catalog.billingCycle,
      },
    }),
  ]);

  if (existing.priceMinor !== catalog.priceMinor) {
    await notifyPriceUpdated({
      userId: user.id,
      subscriptionId: existing.id,
      serviceName:
        existing.service?.name ?? existing.customName ?? catalog.name,
      oldPriceMinor: existing.priceMinor,
      newPriceMinor: catalog.priceMinor,
      currency: catalog.currency,
      billingCycle: catalog.billingCycle,
    });
  }

  await refreshSharedShares(existing.id, user.id);
  refreshValuePages(existing.id);
  await syncBudgetNotification(user.id);
  return {
    success:
      parsed.data.action === "SHARE"
        ? "Aile planına geçildi."
        : "Yıllık plana geçildi.",
  };
}
