import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { istanbulTodayUtc, toIsoDateUtc, type FxRates } from "@/lib/calc";
import { prisma } from "@/server/db";

export const FX_CACHE_TAG = "fx-rates";

export type LatestFxSnapshot = FxRates & {
  dateIso: string | null;
  missing: boolean;
  stale: boolean;
};

function rateToString(rate: { toString: () => string }): string {
  return rate.toString();
}

export async function getLatestFxRates(): Promise<LatestFxSnapshot> {
  "use cache";
  cacheLife("hours");
  cacheTag(FX_CACHE_TAG);

  const [usd, eur] = await Promise.all([
    prisma.exchangeRate.findFirst({
      where: { currency: "USD" },
      orderBy: { date: "desc" },
      select: { rate: true, date: true },
    }),
    prisma.exchangeRate.findFirst({
      where: { currency: "EUR" },
      orderBy: { date: "desc" },
      select: { rate: true, date: true },
    }),
  ]);

  const usdDate = usd ? toIsoDateUtc(usd.date) : null;
  const eurDate = eur ? toIsoDateUtc(eur.date) : null;
  const dateIso =
    usdDate && eurDate
      ? usdDate < eurDate
        ? usdDate
        : eurDate
      : (usdDate ?? eurDate);
  const todayIso = toIsoDateUtc(istanbulTodayUtc());

  return {
    USD: usd ? rateToString(usd.rate) : null,
    EUR: eur ? rateToString(eur.rate) : null,
    dateIso,
    missing: !usd || !eur,
    stale: Boolean(dateIso && dateIso !== todayIso),
  };
}
