import { z } from "zod";

import { clipModelText } from "@/lib/alternatives";
import type { CurrencyCode, FxRates, MoneyTotal } from "@/lib/calc";
import {
  billedSpendBySubscription,
  billedSpendInRange,
  monthHasSpendData,
  monthlyEquivalentSpend,
  parseMonthKey,
  previousMonthKey,
  yearDateRange,
  type HistorySubscription,
  type PriceHistoryEntry,
} from "@/lib/history";
import {
  buildValueReport,
  type DecisionKind,
  type ValueInput,
  type ValueReport,
} from "@/lib/value";

export const REPORT_INSIGHT_PREFIX = "report:";
export const REPORT_COMMENT_MAX = 280;
export const REPORT_SUMMARY_MAX = 400;
export const REPORT_SUGGESTION_LIMIT = 3;

export const reportCommentSchema = z.object({
  summary: z.string().trim().min(1).max(REPORT_SUMMARY_MAX),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        comment: z.string().trim().min(1).max(REPORT_COMMENT_MAX),
      }),
    )
    .max(40),
});

export type ReportComments = z.infer<typeof reportCommentSchema>;

export const cachedReportSchema = z.object({
  source: z.enum(["ai", "rules"]),
  comments: reportCommentSchema,
});

export type CachedReport = z.infer<typeof cachedReportSchema>;

export type ReportHealthItem = {
  id: string;
  name: string;
  score: number;
  decision: DecisionKind;
  hasUsageInfo: boolean;
  monthlyMinor: number | null;
  usageCount: number;
  comment: string;
};

export type ReportSuggestion = {
  id: string;
  title: string;
  reason: string;
  monthlySaveMinor: number;
};

export type MonthComparison = {
  thisMonthMinor: number;
  lastMonthMinor: number;
  deltaMinor: number;
  missingRate: boolean;
};

export type MonthlyReportNumbers = {
  monthKey: string;
  hasData: boolean;
  total: MoneyTotal;
  comparison: MonthComparison | null;
  health: ReportHealthItem[];
  mostValuable: ReportHealthItem | null;
  leastValuable: ReportHealthItem | null;
  suggestions: ReportSuggestion[];
  missingRate: boolean;
};

export type YearSummary = {
  year: number;
  hasData: boolean;
  total: MoneyTotal;
  mostUsed: {
    id: string;
    name: string;
    usageCount: number;
    billedMinor: number;
  } | null;
};

export function reportInsightHash(kind: "month" | "year", period: string, fingerprint: string): string {
  return `${REPORT_INSIGHT_PREFIX}${kind}:${period}:${fingerprint}`;
}

export function isReportInsightHash(hash: string): boolean {
  return hash.startsWith(REPORT_INSIGHT_PREFIX);
}

export function isSuggestionInsightHash(hash: string): boolean {
  return !isReportInsightHash(hash);
}

function ruleComment(item: {
  score: number;
  decision: DecisionKind;
  hasUsageInfo: boolean;
}): string {
  if (!item.hasUsageInfo) {
    return "Kullanım bilgisi yok. Skor kararıyla çelişmemek için bırak önerisi yok.";
  }
  if (item.decision === "CANCEL") {
    return `Değer skoru ${item.score}. Kullanıma göre bırakmayı düşünebilirsin.`;
  }
  if (item.decision === "SHARE") {
    return `Değer skoru ${item.score}. Paylaşmak maliyeti düşürebilir.`;
  }
  if (item.decision === "ON_DEMAND") {
    return `Değer skoru ${item.score}. İhtiyaç oldukça kullanmak daha uygun olabilir.`;
  }
  return `Değer skoru ${item.score}. Kullanımına göre tutmak mantıklı görünüyor.`;
}

export function ruleReportComments(
  health: Array<Pick<ReportHealthItem, "id" | "score" | "decision" | "hasUsageInfo">>,
  comparison: MonthComparison | null,
): ReportComments {
  const summary = comparison
    ? comparison.deltaMinor === 0
      ? "Bu ay geçen ayla aynı aylık eşdeğer harcama görünüyor."
      : comparison.deltaMinor > 0
        ? "Bu ay geçen aya göre aylık eşdeğer harcama artmış."
        : "Bu ay geçen aya göre aylık eşdeğer harcama azalmış."
    : "Bu ayın rakamları aşağıda. Öneriler kurala göre hazırlandı.";

  return {
    summary,
    items: health.map((item) => ({
      id: item.id,
      comment: ruleComment(item),
    })),
  };
}

export function applyReportComments(
  health: ReportHealthItem[],
  comments: ReportComments,
): { summary: string; health: ReportHealthItem[] } {
  const byId = new Map(comments.items.map((item) => [item.id, item.comment]));
  return {
    summary: clipModelText(comments.summary, REPORT_SUMMARY_MAX),
    health: health.map((item) => ({
      ...item,
      comment: clipModelText(
        byId.get(item.id) ?? ruleComment(item),
        REPORT_COMMENT_MAX,
      ),
    })),
  };
}

export function validateReportComments(
  raw: unknown,
  allowedIds: Set<string>,
): ReportComments | null {
  const parsed = reportCommentSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return {
    summary: clipModelText(parsed.data.summary, REPORT_SUMMARY_MAX),
    items: parsed.data.items
      .filter((item) => allowedIds.has(item.id))
      .map((item) => ({
        id: item.id,
        comment: clipModelText(item.comment, REPORT_COMMENT_MAX),
      })),
  };
}

function pickExtremes(health: ReportHealthItem[]): {
  mostValuable: ReportHealthItem | null;
  leastValuable: ReportHealthItem | null;
} {
  if (health.length === 0) {
    return { mostValuable: null, leastValuable: null };
  }
  const ranked = [...health].sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score;
    }
    return left.name.localeCompare(right.name, "tr");
  });
  return {
    mostValuable: ranked[0] ?? null,
    leastValuable: ranked[ranked.length - 1] ?? null,
  };
}

export function reportSuggestionsFromValue(
  report: ValueReport,
): ReportSuggestion[] {
  const suggestions: ReportSuggestion[] = [];

  for (const item of report.items) {
    if (
      item.decision === "CANCEL" &&
      item.hasUsageInfo &&
      item.monthlyMinor &&
      item.monthlyMinor > 0
    ) {
      suggestions.push({
        id: `cancel:${item.id}`,
        title: "Bu aboneliği bırakmayı düşünebilirsin",
        reason: "Kullanımına göre bu abonelik şu an az değer veriyor.",
        monthlySaveMinor: item.monthlyMinor,
      });
    }
    if (item.yearlyOffer && item.yearlyOffer.monthlySaveMinor > 0) {
      suggestions.push({
        id: `yearly:${item.id}`,
        title: "Yıllık plana geçmeyi düşünebilirsin",
        reason: "Katalogdaki yıllık plan aylık eşdeğerde daha ucuz.",
        monthlySaveMinor: item.yearlyOffer.monthlySaveMinor,
      });
    }
    if (item.shareOffer) {
      const save =
        item.shareOffer.individualMonthlyMinor - item.shareOffer.perPersonMinor;
      if (save > 0) {
        suggestions.push({
          id: `share:${item.id}`,
          title: "Paylaşmayı düşünebilirsin",
          reason: "Kişi başı maliyet paylaşınca daha düşük.",
          monthlySaveMinor: save,
        });
      }
    }
  }

  return suggestions
    .sort((left, right) => right.monthlySaveMinor - left.monthlySaveMinor)
    .slice(0, REPORT_SUGGESTION_LIMIT);
}

export function buildMonthlyReportNumbers(input: {
  monthKey: string;
  historySubs: HistorySubscription[];
  priceHistory: PriceHistoryEntry[];
  valueInputs: ValueInput[];
  rates: FxRates;
  now?: Date;
}): MonthlyReportNumbers {
  const now = input.now ?? new Date();
  const parsed = parseMonthKey(input.monthKey);
  if (!parsed) {
    return {
      monthKey: input.monthKey,
      hasData: false,
      total: { totalMinor: 0, missingRate: false },
      comparison: null,
      health: [],
      mostValuable: null,
      leastValuable: null,
      suggestions: [],
      missingRate: false,
    };
  }

  const hasData = monthHasSpendData(
    input.historySubs,
    parsed.year,
    parsed.month,
    now,
  );
  const total = monthlyEquivalentSpend(
    input.historySubs,
    input.priceHistory,
    parsed.year,
    parsed.month,
    input.rates,
    now,
  );
  const previousKey = previousMonthKey(input.monthKey);
  const previousParsed = previousKey ? parseMonthKey(previousKey) : null;
  const previous = previousParsed
    ? monthlyEquivalentSpend(
        input.historySubs,
        input.priceHistory,
        previousParsed.year,
        previousParsed.month,
        input.rates,
        now,
      )
    : null;

  const value = buildValueReport(input.valueInputs, input.rates, now);
  const health: ReportHealthItem[] = value.items.map((item) => ({
    id: item.id,
    name: item.name,
    score: item.score,
    decision: item.decision,
    hasUsageInfo: item.hasUsageInfo,
    monthlyMinor: item.monthlyMinor,
    usageCount: item.usageCount,
    comment: ruleComment(item),
  }));
  const extremes = pickExtremes(health);

  return {
    monthKey: input.monthKey,
    hasData,
    total,
    comparison: previous
      ? {
          thisMonthMinor: total.totalMinor,
          lastMonthMinor: previous.totalMinor,
          deltaMinor: total.totalMinor - previous.totalMinor,
          missingRate: total.missingRate || previous.missingRate,
        }
      : null,
    health,
    mostValuable: extremes.mostValuable,
    leastValuable: extremes.leastValuable,
    suggestions: reportSuggestionsFromValue(value),
    missingRate: total.missingRate || Boolean(previous?.missingRate),
  };
}

export function buildYearSummary(input: {
  year: number;
  historySubs: HistorySubscription[];
  priceHistory: PriceHistoryEntry[];
  usageById: Record<string, { name: string; usageCount: number }>;
  rates: FxRates;
  now?: Date;
}): YearSummary {
  const now = input.now ?? new Date();
  const range = yearDateRange(input.year, now);
  const total = billedSpendInRange(
    input.historySubs,
    input.priceHistory,
    range.from,
    range.to,
    input.rates,
  );
  const billed = billedSpendBySubscription(
    input.historySubs,
    input.priceHistory,
    range.from,
    range.to,
    input.rates,
  );
  const billedById = new Map(billed.map((item) => [item.id, item.totalMinor]));

  let mostUsed: YearSummary["mostUsed"] = null;
  for (const [id, usage] of Object.entries(input.usageById)) {
    const billedMinor = billedById.get(id) ?? 0;
    if (
      !mostUsed ||
      usage.usageCount > mostUsed.usageCount ||
      (usage.usageCount === mostUsed.usageCount &&
        billedMinor > mostUsed.billedMinor)
    ) {
      mostUsed = {
        id,
        name: usage.name,
        usageCount: usage.usageCount,
        billedMinor,
      };
    }
  }

  return {
    year: input.year,
    hasData: total.totalMinor > 0 || billed.some((item) => item.totalMinor > 0),
    total,
    mostUsed,
  };
}

export type ReportModelPayload = {
  locale: string;
  currency: CurrencyCode;
  monthKey: string;
  monthlyTotalMinor: number;
  previousMonthlyTotalMinor: number | null;
  subscriptions: Array<{
    id: string;
    service: string;
    plan: string;
    monthlyMinor: number | null;
    score: number;
    decision: DecisionKind;
    usageCount: number;
    hasUsageInfo: boolean;
  }>;
};

export function buildReportModelPayload(input: {
  locale: string;
  currency: CurrencyCode;
  monthKey: string;
  numbers: MonthlyReportNumbers;
  catalogNames: Record<string, string | null>;
  plans: Record<string, string>;
}): ReportModelPayload {
  return {
    locale: input.locale,
    currency: input.currency,
    monthKey: input.monthKey,
    monthlyTotalMinor: input.numbers.total.totalMinor,
    previousMonthlyTotalMinor: input.numbers.comparison?.lastMonthMinor ?? null,
    subscriptions: input.numbers.health.map((item) => ({
      id: item.id,
      service: input.catalogNames[item.id] ?? "custom",
      plan: input.plans[item.id] ?? "",
      monthlyMinor: item.monthlyMinor,
      score: item.score,
      decision: item.decision,
      usageCount: item.usageCount,
      hasUsageInfo: item.hasUsageInfo,
    })),
  };
}

export function reportPayloadHasPersonalData(payload: unknown): boolean {
  const text = JSON.stringify(payload).toLowerCase();
  return (
    text.includes("email") ||
    text.includes("customname") ||
    text.includes("notes") ||
    text.includes("password")
  );
}
