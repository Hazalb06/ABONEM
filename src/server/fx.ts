import "server-only";

import { parseIsoDateUtc } from "@/lib/calc";
import { parseTcmbUsdEur } from "@/lib/fx-xml";
import { prisma } from "@/server/db";

const TCMB_TODAY_URL = "https://www.tcmb.gov.tr/kurlar/today.xml";
const FETCH_TIMEOUT_MS = 15_000;

export type FxRefreshResult = { ok: true; dateIso: string } | { ok: false };

export async function refreshExchangeRates(): Promise<FxRefreshResult> {
  try {
    const response = await fetch(TCMB_TODAY_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/xml,text/xml" },
    });

    if (!response.ok) {
      return { ok: false };
    }

    const xml = await response.text();
    const parsed = parseTcmbUsdEur(xml);
    if (!parsed) {
      return { ok: false };
    }

    const date = parseIsoDateUtc(parsed.dateIso);
    if (!date) {
      return { ok: false };
    }

    await prisma.$transaction([
      prisma.exchangeRate.upsert({
        where: {
          currency_date: { currency: "USD", date },
        },
        create: { currency: "USD", rate: parsed.USD, date },
        update: { rate: parsed.USD },
      }),
      prisma.exchangeRate.upsert({
        where: {
          currency_date: { currency: "EUR", date },
        },
        create: { currency: "EUR", rate: parsed.EUR, date },
        update: { rate: parsed.EUR },
      }),
    ]);

    return { ok: true, dateIso: parsed.dateIso };
  } catch {
    return { ok: false };
  }
}
