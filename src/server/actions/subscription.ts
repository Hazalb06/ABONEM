"use server";

import { revalidatePath } from "next/cache";

import { computeNextRenewalDate, parseIsoDateUtc } from "@/lib/calc";
import { shouldRecordPriceHistory } from "@/lib/history";
import { canAddCountedSubscription, isPremiumActive } from "@/lib/premium";
import {
  firstZodError,
  statusSchema,
  subscriptionNameKey,
  subscriptionIdSchema,
  subscriptionWriteSchema,
  type SubscriptionWriteInput,
} from "@/lib/subscription";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";
import { findPriceDifference, getCatalog } from "@/server/queries/catalog";
import { getUserPlan } from "@/server/entitlements";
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
    };
  }

  const service = await prisma.service.findUnique({
    where: { id: data.serviceId },
    select: { id: true, name: true },
  });

  if (!service) {
    return null;
  }

  return {
    serviceId: service.id,
    name: service.name,
    customName: null as string | null,
    categoryId: null as string | null,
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

async function countedSubscriptionCount(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<number> {
  return tx.subscription.count({
    where: { userId, status: { not: "CANCELLED" } },
  });
}

async function freeLimitBlocksAdd(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<boolean> {
  const plan = await getUserPlan(userId);
  const countedCount = await countedSubscriptionCount(tx, userId);
  return !canAddCountedSubscription({
    premiumActive: isPremiumActive(plan),
    countedCount,
  });
}

const FREE_LIMIT_ERROR =
  "Ücretsiz planda en fazla 5 abonelik olabilir. Premium ile aç.";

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

  const dates = toStoredDates(parsed.data);
  if (!dates) {
    return { error: "Tarihleri kontrol et." };
  }

  const created = await prisma.$transaction(async (tx) => {
    await lockUserSubscriptions(tx, user.id);
    if (await freeLimitBlocksAdd(tx, user.id)) {
      return { limit: true as const };
    }
    const duplicate = await findDuplicate(tx, {
      userId: user.id,
      name: catalog.name,
    });
    if (duplicate) {
      return { duplicate };
    }

    return tx.subscription.create({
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
        notes: parsed.data.notes || null,
      },
      select: { id: true },
    });
  });

  if ("limit" in created) {
    return { error: FREE_LIMIT_ERROR };
  }

  if ("duplicate" in created) {
    return { error: await duplicateMessage(created.duplicate) };
  }

  refreshSubscriptionPages(created.id);
  await syncBudgetNotification(user.id);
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

    if (reopening && (await freeLimitBlocksAdd(tx, user.id))) {
      return { limit: true as const };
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

    // Para birimi değişince eski ve yeni tutar kıyaslanamaz; döngü yine yazılır.
    if (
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
        notes: parsed.data.notes || null,
      },
    });
    return null;
  });

  if (blocked && "limit" in blocked) {
    return { error: FREE_LIMIT_ERROR };
  }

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

export async function setStatus(
  id: string,
  status: unknown,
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

  const name = existing.service?.name ?? existing.customName ?? "";
  const reopening =
    existing.status === "CANCELLED" && nextStatus !== "CANCELLED";

  const result = await prisma.$transaction(async (tx) => {
    if (reopening) {
      await lockUserSubscriptions(tx, user.id);
      if (await freeLimitBlocksAdd(tx, user.id)) {
        return { limit: true as const };
      }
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
      data: { status: nextStatus },
    });
  });

  if ("limit" in result) {
    return { error: FREE_LIMIT_ERROR };
  }

  if ("duplicate" in result) {
    return { error: await duplicateMessage(result.duplicate) };
  }

  if (result.count === 0) {
    return { error: "Abonelik bulunamadı." };
  }

  refreshSubscriptionPages(existing.id);
  await syncBudgetNotification(user.id);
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
