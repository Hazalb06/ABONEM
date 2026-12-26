import "server-only";

import { byCategory, toBase, toIsoDateUtc, toMonthly } from "@/lib/calc";
import { buildAssistantPayload, type AssistantPayload } from "@/lib/assistant";
import {
  monthlyEquivalentSpend,
  currentMonthKey,
  parseMonthKey,
  previousMonthKey,
} from "@/lib/history";
import { buildValueReport } from "@/lib/value";
import { getUserFxRates } from "@/server/queries/fx";
import { loadPortfolio } from "@/server/queries/portfolio";
import { getLocale } from "@/server/i18n";

export async function getAssistantPayload(
  userId: string,
  now: Date = new Date(),
): Promise<AssistantPayload> {
  const [portfolio, rates, locale] = await Promise.all([
    loadPortfolio(userId, now),
    getUserFxRates(userId),
    getLocale(),
  ]);

  const monthKey = currentMonthKey(now);
  const parsed = parseMonthKey(monthKey)!;
  const current = monthlyEquivalentSpend(
    portfolio.historySubs,
    portfolio.priceHistory,
    parsed.year,
    parsed.month,
    rates,
    now,
  );
  const previousKey = previousMonthKey(monthKey);
  const previousParsed = previousKey ? parseMonthKey(previousKey) : null;
  const previous = previousParsed
    ? monthlyEquivalentSpend(
        portfolio.historySubs,
        portfolio.priceHistory,
        previousParsed.year,
        previousParsed.month,
        rates,
        now,
      )
    : null;

  const value = buildValueReport(portfolio.valueInputs, rates, now);
  const categoryItems = portfolio.items
    .filter((item) => item.status === "ACTIVE")
    .map((item) => ({
      priceMinor: item.countedMinor,
      currency: item.currency,
      billingCycle: item.billingCycle,
      categorySlug: item.categorySlug,
    }));

  return buildAssistantPayload({
    locale,
    currency: rates.base,
    monthlyTotalMinor: current.totalMinor,
    previousMonthlyTotalMinor: previous?.totalMinor ?? null,
    categoryTotals: byCategory(categoryItems, rates).totals,
    subscriptions: value.items.map((item) => {
      const row = portfolio.items.find((entry) => entry.id === item.id);
      const monthly =
        row === undefined
          ? item.monthlyMinor
          : toBase(
              toMonthly(row.countedMinor, row.billingCycle),
              row.currency,
              rates,
            );
      return {
        id: item.id,
        service: row?.catalogServiceName ?? "custom",
        categorySlug: row?.categorySlug ?? "diger",
        plan: row?.catalogPlan ?? "",
        monthlyMinor: monthly,
        usageCount: item.usageCount,
        decision: item.decision,
        nextPayment: row ? toIsoDateUtc(row.nextRenewalDate) : undefined,
      };
    }),
  });
}
