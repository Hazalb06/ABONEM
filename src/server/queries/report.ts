import "server-only";

import { toIsoDateUtc } from "@/lib/calc";
import { currentMonthKey, yearDateRange } from "@/lib/history";
import {
  applyReportComments,
  buildMonthlyReportNumbers,
  buildMonthRows,
  buildReportModelPayload,
  buildYearSummary,
  cachedReportSchema,
  isNumberFree,
  pickExtremes,
  reportInsightHash,
  ruleReportComments,
  validateReportComments,
  type CachedReport,
  type MonthlyReportNumbers,
  type ReportComments,
  type ReportHealthItem,
  type ReportModelPayload,
  type ReportMonthRow,
  type YearSummary,
} from "@/lib/report";
import { visibleCatalogPlans } from "@/lib/subscription";
import { prisma } from "@/server/db";
import {
  dailyQuotaLimit,
  generateReportComments,
  isAiConfigured,
} from "@/server/ai/client";
import { consumeDailyQuota, consumeRateLimit } from "@/server/rate-limit";
import { getUserFxRates, type UserFxSnapshot } from "@/server/queries/fx";
import { loadPortfolio } from "@/server/queries/portfolio";
import { getUserSettings } from "@/server/queries/settings";
import { getLocale, getT } from "@/server/i18n";
import {
  completeFreeAiReportComment,
  hasUsedFreeAiReportComment,
  releaseFreeAiReportComment,
  reserveFreeAiReportComment,
} from "@/server/report-quota";

export type MonthlyReportPageData = {
  rates: UserFxSnapshot;
  monthKey: string;
  isCurrent: boolean;
  numbers: MonthlyReportNumbers;
  months: ReportMonthRow[];
  summary: string;
  health: ReportHealthItem[];
  source: "ai" | "rules";
  fallback: boolean;
  quotaExceeded: boolean;
  rateLimited: boolean;
  countOwnShareOnly: boolean;
  hasSubscriptions: boolean;
  aiCommentPremiumOnly: boolean;
};

export type YearReportPageData = {
  rates: UserFxSnapshot;
  summary: YearSummary;
  countOwnShareOnly: boolean;
  hasSubscriptions: boolean;
};

async function readStoredReport(
  userId: string,
  monthKey: string,
  locale?: string,
): Promise<CachedReport | null> {
  const row = await prisma.aiInsight.findFirst({
    where: {
      userId,
      inputHash: {
        startsWith: reportInsightHash("month", monthKey, locale ?? ""),
      },
    },
    orderBy: { createdAt: "desc" },
    select: { payload: true },
  });
  const parsed = cachedReportSchema.safeParse(row?.payload);
  return parsed.success ? parsed.data : null;
}

async function requestComments(
  userId: string,
  payload: ReportModelPayload,
  now: Date,
): Promise<{
  comments: ReportComments | null;
  quotaExceeded: boolean;
  rateLimited: boolean;
}> {
  const none = { comments: null, quotaExceeded: false, rateLimited: false };
  if (!isAiConfigured() || payload.subscriptions.length === 0) {
    return none;
  }
  if (!(await consumeRateLimit(`ai:${userId}`, 10, 60_000))) {
    return { ...none, rateLimited: true };
  }
  if (
    !(await consumeDailyQuota(`ai:${userId}`, dailyQuotaLimit(), toIsoDateUtc(now)))
  ) {
    return { ...none, quotaExceeded: true };
  }
  const generated = await generateReportComments(payload);
  return {
    ...none,
    comments: generated
      ? validateReportComments(
          generated,
          new Set(payload.subscriptions.map((item) => item.id)),
        )
      : null,
  };
}

export async function getMonthlyReportPageData(
  userId: string,
  monthKey: string,
  now: Date = new Date(),
  premiumAi = false,
): Promise<MonthlyReportPageData> {
  const [portfolio, rates, locale, t] = await Promise.all([
    loadPortfolio(userId, now),
    getUserFxRates(userId),
    getLocale(),
    getT(),
  ]);

  const numbers = buildMonthlyReportNumbers({
    monthKey,
    historySubs: portfolio.historySubs,
    priceHistory: portfolio.priceHistory,
    valueInputs: portfolio.valueInputs,
    rates,
    now,
    t,
  });
  const isCurrent = monthKey === currentMonthKey(now);
  const base = {
    rates,
    monthKey,
    isCurrent,
    numbers,
    months: buildMonthRows({
      monthKey,
      historySubs: portfolio.historySubs,
      priceHistory: portfolio.priceHistory,
      rates,
      now,
    }),
    countOwnShareOnly: portfolio.countOwnShareOnly,
    hasSubscriptions: portfolio.items.length > 0,
    quotaExceeded: false,
    rateLimited: false,
    aiCommentPremiumOnly: false,
  };
  const ruleSummary = ruleReportComments(
    numbers.health,
    numbers.comparison,
    t,
  ).summary;

  // Skor bugünkü kullanıma bakar; geçmiş ayda o ay saklanan rapor gösterilir.
  if (!isCurrent) {
    const stored =
      (await readStoredReport(userId, monthKey, locale)) ??
      (await readStoredReport(userId, monthKey));
    const health = stored?.health ?? [];
    return {
      ...base,
      numbers: {
        ...numbers,
        health,
        ...pickExtremes(health),
        suggestions: stored?.currency === rates.base ? stored.suggestions : [],
      },
      summary: stored?.comments.summary || ruleSummary,
      health,
      source: stored?.source ?? "rules",
      fallback: false,
      aiCommentPremiumOnly: false,
    };
  }

  if (!numbers.hasData) {
    return {
      ...base,
      summary: "",
      health: numbers.health,
      source: "rules",
      fallback: false,
      aiCommentPremiumOnly: false,
    };
  }

  // Yorum ayda bir üretilir; rakamlar her açılışta yeniden hesaplanır.
  const stored = await readStoredReport(userId, monthKey, locale);
  let comments = stored?.source === "ai" ? stored.comments : null;
  let quotaExceeded = false;
  let rateLimited = false;
  let reservedFreeComment = false;
  let aiCommentPremiumOnly = false;

  if (comments && stored) {
    // Karar değiştiyse eski yorum artık geçerli değildir.
    const decisions = new Map(
      stored.health.map((item) => [item.id, item.decision]),
    );
    const current = new Map(
      numbers.health.map((item) => [item.id, item.decision]),
    );
    comments = {
      ...comments,
      items: comments.items.filter(
        (item) => decisions.get(item.id) === current.get(item.id),
      ),
    };
  } else {
    const payload = buildReportModelPayload({
      locale,
      monthKey,
      numbers,
      catalogNames: Object.fromEntries(
        portfolio.items.map((item) => [item.id, item.catalogServiceName]),
      ),
      plans: Object.fromEntries(
        portfolio.items.map((item) => [item.id, item.catalogPlan ?? ""]),
      ),
    });

    let allowAi = premiumAi;
    if (!premiumAi && isAiConfigured() && payload.subscriptions.length > 0) {
      reservedFreeComment = await reserveFreeAiReportComment(
        userId,
        monthKey,
        now,
      );
      allowAi = reservedFreeComment;
      if (!reservedFreeComment) {
        aiCommentPremiumOnly = await hasUsedFreeAiReportComment(
          userId,
          monthKey,
        );
      }
    }

    if (allowAi) {
      const result = await requestComments(userId, payload, now);
      comments = result.comments;
      quotaExceeded = result.quotaExceeded;
      rateLimited = result.rateLimited;
    }

    if (reservedFreeComment) {
      if (comments) {
        await completeFreeAiReportComment(userId, monthKey);
      } else {
        await releaseFreeAiReportComment(userId, monthKey);
      }
    }
  }

  const source = comments ? "ai" : "rules";
  const summary =
    comments && isNumberFree(comments.summary) ? comments.summary : ruleSummary;
  const applied = applyReportComments(
    numbers.health,
    { summary, items: comments?.items ?? [] },
    t,
  );
  const next: CachedReport = {
    source,
    comments: { summary: applied.summary, items: comments?.items ?? [] },
    currency: rates.base,
    health: applied.health,
    suggestions: numbers.suggestions,
  };

  if (
    JSON.stringify(stored) !== JSON.stringify(cachedReportSchema.parse(next))
  ) {
    const inputHash = reportInsightHash("month", monthKey, locale);
    await prisma.aiInsight.upsert({
      where: { userId_inputHash: { userId, inputHash } },
      create: { userId, inputHash, payload: next },
      update: { payload: next },
    });
  }

  return {
    ...base,
    summary: applied.summary,
    health: applied.health,
    source,
    fallback: source !== "ai",
    quotaExceeded,
    rateLimited,
    aiCommentPremiumOnly,
  };
}

export async function getYearReportPageData(
  userId: string,
  year: number,
  now: Date = new Date(),
): Promise<YearReportPageData> {
  const range = yearDateRange(year, now);
  const [portfolio, rates, usage] = await Promise.all([
    loadPortfolio(userId, now),
    getUserFxRates(userId),
    prisma.usageLog.groupBy({
      by: ["subscriptionId"],
      where: {
        subscription: { userId },
        usedAt: { gte: range.from, lte: range.to },
      },
      _count: { _all: true },
    }),
  ]);

  // Son 30 gün değil, o yıl "Bugün kullandım" denen günler sayılır.
  const days = new Map(
    usage.map((row) => [row.subscriptionId, row._count._all]),
  );
  const usageById = Object.fromEntries(
    portfolio.items.map((item) => [
      item.id,
      { name: item.displayName, usageCount: days.get(item.id) ?? 0 },
    ]),
  );

  return {
    rates,
    summary: buildYearSummary({
      year,
      historySubs: portfolio.historySubs,
      priceHistory: portfolio.priceHistory,
      usageById,
      rates,
      now,
    }),
    countOwnShareOnly: portfolio.countOwnShareOnly,
    hasSubscriptions: portfolio.items.length > 0,
  };
}

export async function getSimulatorPageData(userId: string) {
  const [portfolio, rates, settings] = await Promise.all([
    loadPortfolio(userId),
    getUserFxRates(userId),
    getUserSettings(userId),
  ]);
  const isStudent = settings?.isStudent ?? false;

  return {
    rates,
    countOwnShareOnly: portfolio.countOwnShareOnly,
    items: portfolio.items
      .filter((item) => item.status === "ACTIVE" || item.status === "TRIAL")
      .map((item) => ({
        id: item.id,
        name: item.displayName,
        enabled: item.status === "ACTIVE",
        priceMinor: item.countedMinor,
        fullPriceMinor: item.priceMinor,
        currency: item.currency,
        billingCycle: item.billingCycle,
        planName: item.planName,
        status: item.status as "ACTIVE" | "TRIAL",
        plans: visibleCatalogPlans(item.plans, isStudent)
          .filter((plan) => plan.checkedAt && plan.priceMinor > 0)
          .map((plan) => ({
            name: plan.name,
            priceMinor: plan.priceMinor,
            currency: plan.currency,
            billingCycle: plan.billingCycle,
          })),
      })),
  };
}
