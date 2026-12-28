"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isVerifiedPriceDate } from "@/lib/price-catalog";
import { prisma } from "@/server/db";
import { hasFeature } from "@/server/entitlements";
import { findOwnedSuggestion } from "@/server/queries/alternatives";
import { getUserSettings } from "@/server/queries/settings";
import { requireUser } from "@/server/session";
import { syncBudgetNotification } from "@/server/budget-alerts";
import { notifyPriceUpdated } from "@/server/price-alerts";
import { refreshSharedShares } from "@/server/share-sync";

const applySchema = z.object({
  suggestionId: z.string().trim().min(1).max(200),
});

export type AlternativeActionState = {
  error?: string;
  success?: string;
};

function refreshSuggestionPages(id: string) {
  revalidatePath("/analiz/oneriler");
  revalidatePath("/analiz");
  revalidatePath("/kar-zarar");
  revalidatePath("/abonelikler");
  revalidatePath(`/abonelikler/${id}`);
  revalidatePath("/panel");
  revalidatePath("/takvim");
}

export async function applyAlternativeSuggestion(
  input: unknown,
): Promise<AlternativeActionState> {
  const user = await requireUser();
  if (!(await hasFeature(user, "ai_suggestions"))) {
    return { error: "Bu özellik Premium ile açılır." };
  }

  const parsed = applySchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Bu öneri artık geçerli değil." };
  }

  const suggestion = await findOwnedSuggestion(user.id, parsed.data.suggestionId);
  if (!suggestion?.apply || suggestion.kind === "SHARE") {
    return { error: "Bu öneri artık geçerli değil." };
  }

  const existing = await prisma.subscription.findFirst({
    where: { id: suggestion.subscriptionId, userId: user.id },
    select: {
      id: true,
      status: true,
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

  if (suggestion.apply.type === "CANCEL") {
    await prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: { status: "CANCELLED" },
    });
    refreshSuggestionPages(existing.id);
    await syncBudgetNotification(user.id);
    return { success: "Abonelik Abonem'de iptal edildi olarak işaretlendi." };
  }

  const settings = await getUserSettings(user.id);
  const catalog = await prisma.servicePlan.findFirst({
    where: {
      serviceId: suggestion.apply.serviceId,
      name: suggestion.apply.planName,
      isClosed: false,
      isStartingPrice: false,
    },
    select: {
      name: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      priceUpdatedAt: true,
      isStudent: true,
      serviceId: true,
    },
  });

  if (
    !catalog ||
    !isVerifiedPriceDate(catalog.priceUpdatedAt) ||
    catalog.currency !== existing.currency
  ) {
    return { error: "Bu öneri artık geçerli değil." };
  }

  if (catalog.isStudent && !settings?.isStudent) {
    return { error: "Bu öneri artık geçerli değil." };
  }

  await prisma.$transaction([
    prisma.priceHistory.create({
      data: {
        subscriptionId: existing.id,
        oldPriceMinor: existing.priceMinor,
        newPriceMinor: catalog.priceMinor,
        oldBillingCycle: existing.billingCycle,
        newBillingCycle: catalog.billingCycle,
      },
    }),
    prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: {
        serviceId: catalog.serviceId,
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
  refreshSuggestionPages(existing.id);
  await syncBudgetNotification(user.id);
  return { success: "Abonem kaydı güncellendi." };
}
