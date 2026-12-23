import "server-only";

import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";

import {
  istanbulTodayUtc,
  toIsoDateUtc,
  type CurrencyCode,
  type ForeignCurrency,
  type FxRates,
} from "@/lib/calc";
import { prisma } from "@/server/db";
import { getUserSettings } from "@/server/queries/settings";

export const FX_CACHE_TAG = "fx-rates";

type StoredRates = Partial<
  Record<CurrencyCode, { rate: string; dateIso: string }>
>;

export type UserFxSnapshot = FxRates & {
  base: CurrencyCode;
  dateIso: string | null;
  missing: boolean;
  stale: boolean;
};

async function getLatestFxRates(): Promise<StoredRates> {
  "use cache";
  cacheLife("hours");
  cacheTag(FX_CACHE_TAG);

  const rows = await prisma.exchangeRate.findMany({
    distinct: ["currency"],
    orderBy: [{ currency: "asc" }, { date: "desc" }],
    select: { currency: true, rate: true, date: true },
  });

  return Object.fromEntries(
    rows.map((row) => [
      row.currency,
      { rate: row.rate.toString(), dateIso: toIsoDateUtc(row.date) },
    ]),
  );
}

/** Güncel kurlar ve kullanıcının profilde seçtiği para birimi. */
export const getUserFxRates = cache(
  async (userId: string): Promise<UserFxSnapshot> => {
    const [stored, settings] = await Promise.all([
      getLatestFxRates(),
      getUserSettings(userId),
    ]);
    const base = settings?.defaultCurrency ?? "TRY";
    const needed: ForeignCurrency[] = ["USD", "EUR"];
    if (base !== "TRY" && !needed.includes(base)) {
      needed.push(base);
    }

    const dates = needed.flatMap((code) => stored[code]?.dateIso ?? []).sort();
    const dateIso = dates[0] ?? null;

    return {
      ...Object.fromEntries(
        Object.entries(stored).map(([code, item]) => [code, item.rate]),
      ),
      base,
      dateIso,
      missing: dates.length < needed.length,
      stale: Boolean(dateIso && dateIso !== toIsoDateUtc(istanbulTodayUtc())),
    };
  },
);
