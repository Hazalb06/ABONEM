"use server";

import { revalidatePath } from "next/cache";

import { computeNextRenewalDate, parseIsoDateUtc } from "@/lib/calc";
import {
  firstZodError,
  statusSchema,
  subscriptionIdSchema,
  subscriptionWriteSchema,
  type SubscriptionWriteInput,
} from "@/lib/subscription";
import { prisma } from "@/server/db";
import { requireUser } from "@/server/session";

export type SubscriptionActionState = {
  error?: string;
  success?: string;
  id?: string;
};

function refreshSubscriptionPages(id?: string) {
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  revalidatePath("/analiz");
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
      customName: data.customName,
      categoryId: category.id,
    };
  }

  const service = await prisma.service.findUnique({
    where: { id: data.serviceId },
    select: { id: true },
  });

  if (!service) {
    return null;
  }

  return {
    serviceId: service.id,
    customName: null as string | null,
    categoryId: null as string | null,
  };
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

  const dates = toStoredDates(parsed.data);
  if (!dates) {
    return { error: "Tarihleri kontrol et." };
  }

  const created = await prisma.subscription.create({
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
    },
    select: { id: true },
  });

  refreshSubscriptionPages(created.id);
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
    select: { id: true, priceMinor: true, status: true },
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

  await prisma.$transaction(async (tx) => {
    if (existing.priceMinor !== parsed.data.priceMinor) {
      await tx.priceHistory.create({
        data: {
          subscriptionId: existing.id,
          oldPriceMinor: existing.priceMinor,
          newPriceMinor: parsed.data.priceMinor,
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
      },
    });
  });

  refreshSubscriptionPages(existing.id);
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
    select: { id: true, trialEndsAt: true },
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

  const result = await prisma.subscription.updateMany({
    where: { id: existing.id, userId: user.id },
    data: { status: nextStatus },
  });

  if (result.count === 0) {
    return { error: "Abonelik bulunamadı." };
  }

  refreshSubscriptionPages(existing.id);
  return { success: "Durum güncellendi." };
}
