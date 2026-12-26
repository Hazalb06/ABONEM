import type { PrismaClient } from "@/generated/prisma/client";
import { FOREIGN_CURRENCIES, parseIsoDateUtc } from "@/lib/calc";
import { parseTcmbRates } from "@/lib/fx-xml";

const TCMB_TODAY_URL = "https://www.tcmb.gov.tr/kurlar/today.xml";
const FETCH_TIMEOUT_MS = 15_000;

export type FxRefreshResult = { ok: true; dateIso: string } | { ok: false };

/** Hem günlük görev hem `scripts/kurlari-guncelle.ts` bunu kullanır. */
export async function storeTcmbRates(
  prisma: PrismaClient,
): Promise<FxRefreshResult> {
  try {
    const response = await fetch(TCMB_TODAY_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/xml,text/xml" },
    });

    if (!response.ok) {
      return { ok: false };
    }

    const parsed = parseTcmbRates(await response.text());
    const date = parsed ? parseIsoDateUtc(parsed.dateIso) : null;
    if (!parsed || !date) {
      return { ok: false };
    }

    await prisma.$transaction(
      FOREIGN_CURRENCIES.flatMap((currency) => {
        const rate = parsed.rates[currency];
        return rate
          ? [
              prisma.exchangeRate.upsert({
                where: { currency_date: { currency, date } },
                create: { currency, rate, date },
                update: { rate },
              }),
            ]
          : [];
      }),
    );

    return { ok: true, dateIso: parsed.dateIso };
  } catch {
    return { ok: false };
  }
}
