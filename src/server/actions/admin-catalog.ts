"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import {
  istanbulTodayUtc,
  type BillingCycleValue,
  type CurrencyCode,
} from "@/lib/calc";
import { canSaveCatalogPrice } from "@/lib/admin-catalog";
import {
  adminCatalogSaveKind,
  catalogCheckCopy,
  isVerifiedPriceDate,
} from "@/lib/price-catalog";
import { parsePriceInput } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getTranslator, getUserLocales } from "@/server/i18n";
import { CATALOG_CACHE_TAG } from "@/server/queries/catalog";
import { requireAdmin } from "@/server/session";

const updateSchema = z.object({
  planId: z.string().trim().min(1).max(40),
  price: z.string().trim().min(1).max(20),
});

export type AdminCatalogState = {
  error?: string;
  success?: string;
};

async function notifyPlanUsers(options: {
  serviceId: string;
  serviceName: string;
  planName: string;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  priceMinor: number;
}): Promise<number> {
  const subscriptions = await prisma.subscription.findMany({
    where: {
      serviceId: options.serviceId,
      planName: options.planName,
      currency: options.currency,
      billingCycle: options.billingCycle,
      priceMinor: { not: options.priceMinor },
      status: { in: ["ACTIVE", "TRIAL"] },
    },
    select: {
      id: true,
      userId: true,
      user: {
        select: { settings: { select: { notifyPriceChanges: true } } },
      },
    },
  });

  const wanted = subscriptions.filter(
    (item) => item.user.settings?.notifyPriceChanges ?? true,
  );
  if (wanted.length === 0) {
    return 0;
  }

  const locales = await getUserLocales();
  const data = await Promise.all(
    wanted.map(async (item) => ({
      userId: item.userId,
      subscriptionId: item.id,
      type: "price_change",
      scheduledFor: istanbulTodayUtc(),
      ...catalogCheckCopy({
        serviceName: options.serviceName,
        planName: options.planName,
        t: await getTranslator(locales.get(item.userId) ?? DEFAULT_LOCALE),
      }),
    })),
  );

  const result = await prisma.notification.createMany({
    data,
    skipDuplicates: true,
  });
  return result.count;
}

export async function updateCatalogPlanPrice(
  _prev: AdminCatalogState,
  formData: FormData,
): Promise<AdminCatalogState> {
  await requireAdmin();

  const parsed = updateSchema.safeParse({
    planId: String(formData.get("planId") ?? ""),
    price: String(formData.get("price") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Fiyatı kontrol et." };
  }
  if (!canSaveCatalogPrice(parsed.data.price)) {
    return { error: "Fiyatı kontrol et." };
  }

  const priceMinor = parsePriceInput(parsed.data.price);
  if (priceMinor === null) {
    return { error: "Tutarı 229,99 gibi yaz." };
  }

  const plan = await prisma.servicePlan.findUnique({
    where: { id: parsed.data.planId },
    select: {
      id: true,
      name: true,
      priceMinor: true,
      currency: true,
      billingCycle: true,
      priceUpdatedAt: true,
      isClosed: true,
      isStartingPrice: true,
      serviceId: true,
      service: { select: { name: true } },
    },
  });
  if (!plan) {
    return { error: "Plan bulunamadı." };
  }

  const saveKind = adminCatalogSaveKind({
    currentPriceMinor: plan.priceMinor,
    nextPriceMinor: priceMinor,
    verified: isVerifiedPriceDate(plan.priceUpdatedAt),
  });
  if (saveKind === "unchanged") {
    return { success: "Fiyat zaten güncel." };
  }
  if (saveKind === "verify") {
    await prisma.servicePlan.update({
      where: { id: plan.id },
      data: { priceUpdatedAt: istanbulTodayUtc() },
    });
    revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
    revalidatePath("/yonetim/katalog");
    revalidatePath("/abonelikler");
    return { success: "Fiyat doğrulandı." };
  }

  await prisma.servicePlan.update({
    where: { id: plan.id },
    data: {
      priceMinor,
      priceUpdatedAt: istanbulTodayUtc(),
      sourceUrl: null,
    },
  });

  if (!plan.isClosed && !plan.isStartingPrice) {
    await notifyPlanUsers({
      serviceId: plan.serviceId,
      serviceName: plan.service.name,
      planName: plan.name,
      currency: plan.currency,
      billingCycle: plan.billingCycle,
      priceMinor,
    });
  }

  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
  revalidatePath("/yonetim/katalog");
  revalidatePath("/abonelikler");
  return { success: "Katalog fiyatı güncellendi." };
}
