import "server-only";

import { billedSpendInRange, yearDateRange } from "@/lib/history";
import { istanbulTodayUtc } from "@/lib/calc";
import { loadPortfolio } from "@/server/queries/portfolio";
import { getUserFxRates } from "@/server/queries/fx";

export async function getYearSpendCard(userId: string, now: Date = new Date()) {
  const year = istanbulTodayUtc(now).getUTCFullYear();
  const range = yearDateRange(year, now);
  const [portfolio, rates] = await Promise.all([
    loadPortfolio(userId, now),
    getUserFxRates(userId),
  ]);
  const total = billedSpendInRange(
    portfolio.historySubs,
    portfolio.priceHistory,
    range.from,
    range.to,
    rates,
  );
  return { year, total, rates, countOwnShareOnly: portfolio.countOwnShareOnly };
}
