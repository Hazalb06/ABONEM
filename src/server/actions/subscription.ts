"use server";

import { revalidatePath } from "next/cache";

import { computeNextRenewalDate, parseIsoDateUtc } from "@/lib/calc";
import { shouldRecordPriceHistory } from "@/lib/history";
import { currentPaymentMonthKey } from "@/lib/payment";
import { priceMinorSchema } from "@/lib/money";
import { z } from "zod";
import {
  firstZodError,
  isClosedPlanSelection,
  statusSchema,
  subscriptionNameKey,
  subscriptionIdSchema,
  subscriptionWriteSchema,
  type SubscriptionWriteInput,
} from "@/lib/subscription";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";
import { awardBadge } from "@/server/badges";
import { findPriceDifference, getCatalog } from "@/server/queries/catalog";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";
import { syncBudgetNotification } from "@/server/budget-alerts";
import { notifyPriceUpdated } from "@/server/price-alerts";
import { refreshSharedShares } from "@/server/share-sync";

export type SubscriptionActionState = {
  error?: string;
  success?: string;
  id?: string;
};

function refreshSubscriptionPages(id?: string) {
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  revalidatePath("/analiz");
  revalidatePath("/analiz/oneriler");
  revalidatePath("/kar-zarar");
  revalidatePath("/takvim");
  if (id) {
    revalidatePath(`/abonelikler/${id}`);
  }
}

async function ownedCardId(
  userId: string,
  paymentCardId: string | null | undefined,
): Promise<{ ok: true; id: string | null } | { ok: false }> {
  if (!paymentCardId) {
    return { ok: true, id: null };
  }
  const card = await prisma.paymentCard.findFirst({
    where: { id: paymentCardId, userId },
    select: { id: true },
  });
  if (!card) {
    return { ok: false };
  }
  return { ok: true, id: card.id };
}

function parseWriteInput(
  input: unknown,
): { ok: true; data: SubscriptionWriteInput } | { ok: false; error: string } {
  const parsed = subscriptionWriteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodError(parsed.error) };
  }
  return { ok: true, data: parsed.data };
}

async function resolveCatalogLink(data: SubscriptionWriteInput) {
  if (!data.serviceId) {
    if (!data.categoryId) {
      return null;
    }

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });

    if (!category) {
      return null;
    }

    return {
      serviceId: null as string | null,
      name: data.customName ?? "",
      customName: data.customName,
      categoryId: category.id,
      amountKind: data.amountKind,
      isMandatory: data.isMandatory,
    };
  }

  const service = await prisma.service.findUnique({
    where: { id: data.serviceId },
    select: {
      id: true,
      name: true,
      amountKind: true,
      isMandatory: true,
    },
  });

  if (!service) {
    return null;
  }

  return {
    serviceId: service.id,
    name: service.name,
    customName: null as string | null,
    categoryId: null as string | null,
    amountKind: service.amountKind,
    isMandatory: service.isMandatory,
  };
}

/**
 * Aynı kullanıcının kayıtlarını sıraya sokar; çift tıklama iki kayıt açamaz.
 * Kilit işlem bitince kendiliğinden kalkar.
 */
async function lockUserSubscriptions(
  tx: Prisma.TransactionClient,
  userId: string,
) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`subscription:${userId}`}))`;
}

/** İptal edilenler sayılmaz: bırakılan servise yeniden abone olunabilir. */
async function findDuplicate(
  tx: Prisma.TransactionClient,
  options: { userId: string; name: string; exceptId?: string },
): Promise<string | null> {
  const others = await tx.subscription.findMany({
    where: {
      userId: options.userId,
      status: { not: "CANCELLED" },
      id: options.exceptId ? { not: options.exceptId } : undefined,
    },
    select: { customName: true, service: { select: { name: true } } },
  });
  const key = subscriptionNameKey(options.name);

  for (const item of others) {
    const name = item.service?.name ?? item.customName;
    if (name && subscriptionNameKey(name) === key) {
      return name;
    }
  }
  return null;
}

async function duplicateMessage(name: string): Promise<string> {
  const t = await getT();
  return t(
    "{servis} zaten kayıtlı. Abonelikler sayfasından onu düzenleyebilirsin.",
    { servis: name },
  );
}

function toStoredDates(data: SubscriptionWriteInput) {
  const startDate = parseIsoDateUtc(data.startDate);
  if (!startDate) {
    return null;
  }

  const requestedRenewal = data.nextRenewalDate
    ? parseIsoDateUtc(data.nextRenewalDate)
    : null;
  const trialEndsAt =
    data.isTrial && data.trialEndsAt ? parseIsoDateUtc(data.trialEndsAt) : null;

  if (data.isTrial && !trialEndsAt) {
    return null;
  }

  const nextRenewalDate = computeNextRenewalDate({
    startDate,
    cycle: data.billingCycle,
    nextRenewalDate:
      data.isTrial && trialEndsAt ? trialEndsAt : requestedRenewal,
  });

  return { startDate, nextRenewalDate, trialEndsAt };
}

export async function createSubscription(
  input: unknown,
): Promise<SubscriptionActionState> {
  const user = await requireUser();
  const parsed = parseWriteInput(input);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const catalog = await resolveCatalogLink(parsed.data);
  if (!catalog) {
    return {
      error: parsed.data.serviceId
        ? "Seçilen servis bulunamadı."
        : "Seçilen kategori bulunamadı.",
    };
  }

  if (catalog.serviceId) {
    const plans = await prisma.servicePlan.findMany({
      where: { serviceId: catalog.serviceId },
      select: { name: true, isClosed: true },
    });
    if (isClosedPlanSelection(plans, parsed.data.planName)) {
      return { error: "Bu plan artık yeni eklemeye kapalı." };
    }
  }

  const dates = toStoredDates(parsed.data);
  if (!dates) {
    return { error: "Tarihleri kontrol et." };
  }

  const card = await ownedCardId(user.id, parsed.data.paymentCardId || null);
  if (!card.ok) {
    return { error: "Kart bulunamadı." };
  }

  const created = await prisma.$transaction(async (tx) => {
    await lockUserSubscriptions(tx, user.id);
    const duplicate = await findDuplicate(tx, {
      userId: user.id,
      name: catalog.name,
    });
    if (duplicate) {
      return { duplicate };
    }

    const installmentCount = parsed.data.installmentCount ?? null;
    const installmentCurrent = parsed.data.installmentCurrent ?? 1;
    const createdRow = await tx.subscription.create({
      data: {
        userId: user.id,
        serviceId: catalog.serviceId,
        categoryId: catalog.categoryId,
        customName: catalog.customName,
        planName: parsed.data.planName,
        priceMinor: parsed.data.priceMinor,
        currency: parsed.data.currency,
        billingCycle: parsed.data.billingCycle,
        startDate: dates.startDate,
        nextRenewalDate: dates.nextRenewalDate,
        status: parsed.data.isTrial ? "TRIAL" : "ACTIVE",
        trialEndsAt: dates.trialEndsAt,
        autoRenew: parsed.data.autoRenew,
        paymentLabel: parsed.data.paymentLabel || null,
        paymentCardId: card.id,
        notes: parsed.data.notes || null,
        amountKind: parsed.data.amountKind,
        isMandatory: parsed.data.isMandatory,
        installmentCount,
        installmentPaid: installmentCount
          ? Math.max(0, installmentCurrent - 1)
          : 0,
      },
      select: { id: true, amountKind: true },
    });

    if (createdRow.amountKind === "VARIABLE") {
      await tx.monthlyAmount.create({
        data: {
          subscriptionId: createdRow.id,
          monthKey: currentPaymentMonthKey(),
          amountMinor: parsed.data.priceMinor,
        },
      });
    }

    return createdRow;
  });

  if ("duplicate" in created) {
    return { error: await duplicateMessage(created.duplicate) };
  }

  refreshSubscriptionPages(created.id);
  await syncBudgetNotification(user.id);
  await awardBadge(user.id, "ilk-adim");
  return { success: "Abonelik eklendi.", id: created.id };
}

export async function updateSubscription(
  id: string,
  input: unknown,
): Promise<SubscriptionActionState> {
  const user = await requireUser();
  const parsedId = subscriptionIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { error: "Abonelik bulunamadı." };
  }

  const parsed = parseWriteInput(input);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const existing = await prisma.subscription.findFirst({
    where: { id: parsedId.data, userId: user.id },
    select: {
      id: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      status: true,
      customName: true,
      amountKind: true,
      service: { select: { name: true } },
    },
  });

  if (!existing) {
    return { error: "Abonelik bulunamadı." };
  }

  const catalog = await resolveCatalogLink(parsed.data);
  if (!catalog) {
    return {
      error: parsed.data.serviceId
        ? "Seçilen servis bulunamadı."
        : "Seçilen kategori bulunamadı.",
    };
  }

  const dates = toStoredDates(parsed.data);
  if (!dates) {
    return { error: "Tarihleri kontrol et." };
  }

  const card = await ownedCardId(user.id, parsed.data.paymentCardId || null);
  if (!card.ok) {
    return { error: "Kart bulunamadı." };
  }

  const nextStatus = parsed.data.isTrial
    ? "TRIAL"
    : existing.status === "TRIAL"
      ? "ACTIVE"
      : existing.status;
  const reopening =
    existing.status === "CANCELLED" && nextStatus !== "CANCELLED";

  // Ad değişmediyse bakılmaz; eskiden kalan çift kayıtlar düzenlenebilsin.
  const previousName = existing.service?.name ?? existing.customName ?? "";
  const nameChanged =
    subscriptionNameKey(previousName) !== subscriptionNameKey(catalog.name);

  const blocked = await prisma.$transaction(async (tx) => {
    if (reopening || (nameChanged && existing.status !== "CANCELLED")) {
      await lockUserSubscriptions(tx, user.id);
    }

    if (nameChanged && existing.status !== "CANCELLED") {
      const found = await findDuplicate(tx, {
        userId: user.id,
        name: catalog.name,
        exceptId: existing.id,
      });
      if (found) {
        return { duplicate: found };
      }
    }

    const nextAmountKind = parsed.data.amountKind;
    const variableAmount = nextAmountKind === "VARIABLE";

    // Değişen tutarda geçmiş aylar MonthlyAmount'ta durur; PriceHistory yazılmaz.
    if (
      !variableAmount &&
      shouldRecordPriceHistory({
        currencyChanged: existing.currency !== parsed.data.currency,
        priceChanged: existing.priceMinor !== parsed.data.priceMinor,
        cycleChanged: existing.billingCycle !== parsed.data.billingCycle,
      })
    ) {
      await tx.priceHistory.create({
        data: {
          subscriptionId: existing.id,
          oldPriceMinor: existing.priceMinor,
          newPriceMinor: parsed.data.priceMinor,
          oldBillingCycle: existing.billingCycle,
          newBillingCycle: parsed.data.billingCycle,
        },
      });
    }

    await tx.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: {
        serviceId: catalog.serviceId,
        categoryId: catalog.categoryId,
        customName: catalog.customName ?? parsed.data.customName,
        planName: parsed.data.planName,
        priceMinor: parsed.data.priceMinor,
        currency: parsed.data.currency,
        billingCycle: parsed.data.billingCycle,
        startDate: dates.startDate,
        nextRenewalDate: dates.nextRenewalDate,
        status: nextStatus,
        trialEndsAt: dates.trialEndsAt,
        autoRenew: parsed.data.autoRenew,
        paymentLabel: parsed.data.paymentLabel || null,
        paymentCardId: card.id,
        notes: parsed.data.notes || null,
        amountKind: nextAmountKind,
        isMandatory: parsed.data.isMandatory,
        installmentCount: parsed.data.installmentCount ?? null,
        installmentPaid: parsed.data.installmentCount
          ? Math.max(0, (parsed.data.installmentCurrent ?? 1) - 1)
          : 0,
      },
    });

    if (variableAmount) {
      await tx.monthlyAmount.upsert({
        where: {
          subscriptionId_monthKey: {
            subscriptionId: existing.id,
            monthKey: currentPaymentMonthKey(),
          },
        },
        update: { amountMinor: parsed.data.priceMinor },
        create: {
          subscriptionId: existing.id,
          monthKey: currentPaymentMonthKey(),
          amountMinor: parsed.data.priceMinor,
        },
      });
    }

    return null;
  });

  if (blocked && "duplicate" in blocked) {
    return { error: await duplicateMessage(blocked.duplicate) };
  }

  if (
    existing.currency === parsed.data.currency &&
    existing.priceMinor !== parsed.data.priceMinor
  ) {
    await notifyPriceUpdated({
      userId: user.id,
      subscriptionId: existing.id,
      serviceName:
        existing.service?.name ?? existing.customName ?? parsed.data.planName,
      oldPriceMinor: existing.priceMinor,
      newPriceMinor: parsed.data.priceMinor,
      currency: parsed.data.currency,
      billingCycle: parsed.data.billingCycle,
    });
  }

  await refreshSharedShares(existing.id, user.id);
  refreshSubscriptionPages(existing.id);
  await syncBudgetNotification(user.id);
  return { success: "Abonelik güncellendi.", id: existing.id };
}

export async function deleteSubscription(
  id: string,
): Promise<SubscriptionActionState> {
  const user = await requireUser();
  const parsedId = subscriptionIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { error: "Abonelik bulunamadı." };
  }

  const result = await prisma.subscription.deleteMany({
    where: { id: parsedId.data, userId: user.id },
  });

  if (result.count === 0) {
    return { error: "Abonelik bulunamadı." };
  }

  refreshSubscriptionPages();
  await syncBudgetNotification(user.id);
  return { success: "Abonelik silindi." };
}

const pauseSchema = z.object({
  pauseNote: z
    .string()
    .trim()
    .max(200, "Dondurma notu en fazla 200 karakter olabilir.")
    .optional()
    .default(""),
  resumeDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Dönüş tarihini takvimden seç.")
    .refine((value) => parseIsoDateUtc(value) !== null, "Geçerli bir dönüş tarihi seç."),
});

export async function setStatus(
  id: string,
  status: unknown,
  pause?: unknown,
): Promise<SubscriptionActionState> {
  const user = await requireUser();
  const parsedId = subscriptionIdSchema.safeParse(id);
  const parsedStatus = statusSchema.safeParse(status);

  if (!parsedId.success || !parsedStatus.success) {
    return { error: "Abonelik bulunamadı." };
  }

  const existing = await prisma.subscription.findFirst({
    where: { id: parsedId.data, userId: user.id },
    select: {
      id: true,
      trialEndsAt: true,
      status: true,
      customName: true,
      service: { select: { name: true } },
    },
  });

  if (!existing) {
    return { error: "Abonelik bulunamadı." };
  }

  const nextStatus =
    parsedStatus.data === "ACTIVE" &&
    existing.trialEndsAt &&
    existing.trialEndsAt.getTime() > Date.now()
      ? "TRIAL"
      : parsedStatus.data;

  let pauseNote: string | null = null;
  let resumeDate: Date | null = null;
  if (nextStatus === "PAUSED") {
    const parsedPause = pauseSchema.safeParse(pause ?? {});
    if (!parsedPause.success) {
      return { error: firstZodError(parsedPause.error) };
    }
    resumeDate = parseIsoDateUtc(parsedPause.data.resumeDate);
    if (!resumeDate) {
      return { error: "Geçerli bir dönüş tarihi seç." };
    }
    pauseNote = parsedPause.data.pauseNote || null;
  }

  const name = existing.service?.name ?? existing.customName ?? "";
  const reopening =
    existing.status === "CANCELLED" && nextStatus !== "CANCELLED";

  const result = await prisma.$transaction(async (tx) => {
    if (reopening) {
      await lockUserSubscriptions(tx, user.id);
      const duplicate = await findDuplicate(tx, {
        userId: user.id,
        name,
        exceptId: existing.id,
      });
      if (duplicate) {
        return { duplicate };
      }
    }

    return tx.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: {
        status: nextStatus,
        pauseNote: nextStatus === "PAUSED" ? pauseNote : null,
        resumeDate: nextStatus === "PAUSED" ? resumeDate : null,
      },
    });
  });

  if ("duplicate" in result) {
    return { error: await duplicateMessage(result.duplicate) };
  }

  if (result.count === 0) {
    return { error: "Abonelik bulunamadı." };
  }

  refreshSubscriptionPages(existing.id);
  await syncBudgetNotification(user.id);
  if (nextStatus === "CANCELLED") {
    await awardBadge(user.id, "para-avcisi");
  }
  return { success: "Durum güncellendi." };
}

export async function applyCatalogPrice(
  id: string,
): Promise<SubscriptionActionState> {
  const user = await requireUser();
  const parsedId = subscriptionIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { error: "Abonelik bulunamadı." };
  }

  const [existing, catalog] = await Promise.all([
    prisma.subscription.findFirst({
      where: { id: parsedId.data, userId: user.id },
      select: {
        id: true,
        serviceId: true,
        planName: true,
        priceMinor: true,
        currency: true,
        billingCycle: true,
        status: true,
        customName: true,
        service: { select: { name: true } },
      },
    }),
    getCatalog(),
  ]);

  if (!existing) {
    return { error: "Abonelik bulunamadı." };
  }

  const plan = findPriceDifference(existing, catalog.services);
  if (!plan) {
    return { success: "Fiyat zaten güncel.", id: existing.id };
  }

  await prisma.$transaction([
    prisma.priceHistory.create({
      data: {
        subscriptionId: existing.id,
        oldPriceMinor: existing.priceMinor,
        newPriceMinor: plan.priceMinor,
        oldBillingCycle: existing.billingCycle,
        newBillingCycle: existing.billingCycle,
      },
    }),
    prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: { priceMinor: plan.priceMinor },
    }),
  ]);

  await notifyPriceUpdated({
    userId: user.id,
    subscriptionId: existing.id,
    serviceName: existing.service?.name ?? existing.customName ?? existing.planName,
    oldPriceMinor: existing.priceMinor,
    newPriceMinor: plan.priceMinor,
    currency: existing.currency,
    billingCycle: existing.billingCycle,
  });

  await refreshSharedShares(existing.id, user.id);
  refreshSubscriptionPages(existing.id);
  await syncBudgetNotification(user.id);
  return { success: "Fiyat güncellendi.", id: existing.id };
}

const monthlyAmountWriteSchema = z.object({
  subscriptionId: subscriptionIdSchema,
  amountMinor: priceMinorSchema,
});

export async function saveMonthlyAmount(
  input: unknown,
): Promise<SubscriptionActionState> {
  const user = await requireUser();
  const parsed = monthlyAmountWriteSchema.safeParse(input);
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const existing = await prisma.subscription.findFirst({
    where: { id: parsed.data.subscriptionId, userId: user.id },
    select: { id: true, amountKind: true },
  });

  if (!existing) {
    return { error: "Abonelik bulunamadı." };
  }

  if (existing.amountKind !== "VARIABLE") {
    return { error: "Bu ödeme için her ay tutar girilmez." };
  }

  const monthKey = currentPaymentMonthKey();
  await prisma.$transaction([
    prisma.monthlyAmount.upsert({
      where: {
        subscriptionId_monthKey: {
          subscriptionId: existing.id,
          monthKey,
        },
      },
      update: { amountMinor: parsed.data.amountMinor },
      create: {
        subscriptionId: existing.id,
        monthKey,
        amountMinor: parsed.data.amountMinor,
      },
    }),
    prisma.subscription.updateMany({
      where: { id: existing.id, userId: user.id },
      data: { priceMinor: parsed.data.amountMinor },
    }),
  ]);

  refreshSubscriptionPages(existing.id);
  await syncBudgetNotification(user.id);
  return { success: "Bu ayın tutarı kaydedildi.", id: existing.id };
}
