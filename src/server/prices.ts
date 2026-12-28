import "server-only";

import { istanbulTodayUtc } from "@/lib/calc";
import {
  checkedAtDate,
  hasPriceChanged,
  isSuspiciousChange,
  isVerifiedPriceDate,
  parsePriceCatalog,
  priceChangeCopy,
  shouldApplyCatalogPrice,
  type PricePlan,
  type PriceService,
} from "@/lib/price-catalog";
import { prisma } from "@/server/db";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getTranslator, getUserLocales } from "@/server/i18n";

const DEFAULT_PRICE_URL =
  "https://raw.githubusercontent.com/Hazalb06/ABONEM/main/data/fiyatlar.json";
const FETCH_TIMEOUT_MS = 15_000;

export type PriceRefreshResult =
  | {
      ok: true;
      checked: number;
      updated: number;
      notified: number;
      needsReview: string[];
    }
  | { ok: false };

async function fetchPriceCatalog(): Promise<PriceService[] | null> {
  try {
    const response = await fetch(
      process.env.PRICE_CATALOG_URL || DEFAULT_PRICE_URL,
      { cache: "no-store", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );
    if (!response.ok) {
      return null;
    }
    return parsePriceCatalog(await response.json());
  } catch {
    return null;
  }
}

async function notifySubscribers(options: {
  serviceId: string;
  serviceName: string;
  plan: PricePlan;
  now: Date;
}): Promise<number> {
  const { plan } = options;
  const subscriptions = await prisma.subscription.findMany({
    where: {
      serviceId: options.serviceId,
      planName: plan.name,
      currency: plan.currency,
      billingCycle: plan.billingCycle,
      priceMinor: { not: plan.priceMinor },
      status: { in: ["ACTIVE", "TRIAL"] },
    },
    select: {
      id: true,
      userId: true,
      priceMinor: true,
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
      scheduledFor: istanbulTodayUtc(options.now),
      ...priceChangeCopy({
        serviceName: options.serviceName,
        planName: plan.name,
        currency: plan.currency,
        newPriceMinor: plan.priceMinor,
        userPriceMinor: item.priceMinor,
        billingCycle: plan.billingCycle,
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

export async function refreshCatalogPrices(
  now: Date = new Date(),
): Promise<PriceRefreshResult> {
  const catalog = await fetchPriceCatalog();
  if (!catalog) {
    return { ok: false };
  }

  const services = await prisma.service.findMany({
    where: { slug: { in: catalog.map((item) => item.slug) } },
    select: {
      id: true,
      slug: true,
      name: true,
      plans: {
        select: {
          id: true,
          name: true,
          priceMinor: true,
          currency: true,
          billingCycle: true,
          priceUpdatedAt: true,
        },
      },
    },
  });
  const serviceBySlug = new Map(services.map((item) => [item.slug, item]));

  let checked = 0;
  let updated = 0;
  let notified = 0;
  const needsReview: string[] = [];

  for (const entry of catalog) {
    const service = serviceBySlug.get(entry.slug);
    if (!service) {
      continue;
    }

    for (const plan of entry.plans) {
      checked += 1;
      const current = service.plans.find((item) => item.name === plan.name);
      const data = {
        priceMinor: plan.priceMinor,
        currency: plan.currency,
        billingCycle: plan.billingCycle,
        maxMembers: plan.maxMembers,
        isStudent: plan.isStudent,
        priceUpdatedAt: checkedAtDate(plan.checkedAt),
      };

      if (!current) {
        await prisma.servicePlan.create({
          data: { serviceId: service.id, name: plan.name, ...data },
        });
        updated += 1;
        continue;
      }

      if (
        !shouldApplyCatalogPrice({
          catalogCheckedAt: plan.checkedAt,
          currentPriceUpdatedAt: current.priceUpdatedAt,
        })
      ) {
        continue;
      }

      const changed = hasPriceChanged(current, plan);
      // İlk kez doğrulanan fiyat zam değildir; kıyaslanmaz ve bildirilmez.
      const wasVerified = isVerifiedPriceDate(current.priceUpdatedAt);
      if (
        changed &&
        wasVerified &&
        plan.checkedAt &&
        isSuspiciousChange(current, plan)
      ) {
        needsReview.push(`${service.name} ${plan.name}`);
        continue;
      }

      await prisma.servicePlan.update({ where: { id: current.id }, data });
      if (changed && plan.checkedAt) {
        updated += 1;
        if (!wasVerified) {
          continue;
        }
        notified += await notifySubscribers({
          serviceId: service.id,
          serviceName: service.name,
          plan,
          now,
        });
      }
    }
  }

  return { ok: true, checked, updated, notified, needsReview };
}
