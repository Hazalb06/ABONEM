import "server-only";

import {
  toBase,
  toYearly,
  type BillingCycleValue,
  type CurrencyCode,
} from "@/lib/calc";
import { priceUpdateCopy } from "@/lib/price-catalog";
import { prisma } from "@/server/db";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getTranslator, getUserLocales } from "@/server/i18n";
import { getUserFxRates } from "@/server/queries/fx";

export async function notifyPriceUpdated(options: {
  userId: string;
  subscriptionId: string;
  serviceName: string;
  oldPriceMinor: number;
  newPriceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
}): Promise<void> {
  if (options.oldPriceMinor === options.newPriceMinor) {
    return;
  }

  const settings = await prisma.userSettings.findUnique({
    where: { userId: options.userId },
    select: { notifyPriceChanges: true },
  });
  if (settings?.notifyPriceChanges === false) {
    return;
  }

  const rates = await getUserFxRates(options.userId);
  const oldBase = toBase(options.oldPriceMinor, options.currency, rates);
  const newBase = toBase(options.newPriceMinor, options.currency, rates);
  const converted = oldBase !== null && newBase !== null;
  const oldYearly = toYearly(
    converted ? oldBase : options.oldPriceMinor,
    options.billingCycle,
  );
  const newYearly = toYearly(
    converted ? newBase : options.newPriceMinor,
    options.billingCycle,
  );

  const locales = await getUserLocales();
  const t = await getTranslator(locales.get(options.userId) ?? DEFAULT_LOCALE);
  const copy = priceUpdateCopy({
    serviceName: options.serviceName,
    currency: converted ? rates.base : options.currency,
    oldPriceMinor: converted ? oldBase : options.oldPriceMinor,
    newPriceMinor: converted ? newBase : options.newPriceMinor,
    yearlyImpactMinor: newYearly - oldYearly,
    t,
  });

  await prisma.notification.create({
    data: {
      userId: options.userId,
      subscriptionId: options.subscriptionId,
      type: "price_updated",
      title: copy.title,
      body: copy.body,
    },
  });
}
