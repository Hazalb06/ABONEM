import { z } from "zod";

import { clipModelText } from "@/lib/alternatives";
import type { FxRates, MoneyTotal } from "@/lib/calc";
import { turkish, type Translator } from "@/lib/i18n/translate";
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
  DECISIONS,
  type DecisionKind,
  type ValueInput,
  type ValueReport,
} from "@/lib/value";

export const REPORT_INSIGHT_PREFIX = "report:";
export const REPORT_COMMENT_MAX = 280;
export const REPORT_SUMMARY_MAX = 400;
export const REPORT_SUGGESTION_LIMIT = 3;
export const REPORT_COMPARE_MONTHS = 6;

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

/** Ay bitince skorlar değişmesin diye raporun son hâli de saklanır. */
export const cachedReportSchema = z.object({
  source: z.enum(["ai", "rules"]),
  comments: reportCommentSchema.extend({ summary: z.string() }),
  currency: z.string(),
  health: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      score: z.number(),
      decision: z.enum(DECISIONS),
      hasUsageInfo: z.boolean(),
      monthlyMinor: z.number().int().nullable(),
      usageCount: z.number(),
      comment: z.string(),
    }),
  ),
  suggestions: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      title: z.string(),
      reason: z.string(),
      monthlySaveMinor: z.number().int(),
    }),
  ),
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
  name: string;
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

export function reportInsightHash(
  kind: "month" | "year",
  period: string,
  fingerprint: string,
): string {
  return `${REPORT_INSIGHT_PREFIX}${kind}:${period}:${fingerprint}`;
}

export function isReportInsightHash(hash: string): boolean {
  return hash.startsWith(REPORT_INSIGHT_PREFIX);
}

export function isSuggestionInsightHash(hash: string): boolean {
  return !isReportInsightHash(hash);
}

function ruleComment(
  item: { score: number; decision: DecisionKind; hasUsageInfo: boolean },
  t: Translator,
): string {
  const skor = { skor: item.score };
  if (!item.hasUsageInfo) {
    return t("Kullanım bilgisi girilmediği için iptal önerilmez.");
  }
  if (item.decision === "CANCEL") {
    return t("Değer skoru {skor}. İptal etmeyi düşünebilirsin.", skor);
  }
  if (item.decision === "SHARE") {
    return t("Değer skoru {skor}. Paylaşmak maliyeti düşürebilir.", skor);
  }
  if (item.decision === "ON_DEMAND") {
    return t("Değer skoru {skor}. İhtiyaç oldukça kullanabilirsin.", skor);
  }
  return t("Değer skoru {skor}. Tutmak mantıklı görünüyor.", skor);
}

/** Rakamlar koddan gelir; içinde sayı veya para simgesi olan yorum atılır. */
export function isNumberFree(text: string): boolean {
  return !/[\p{Nd}\p{Sc}%]/u.test(text);
}

export function ruleReportComments(
  health: Array<
    Pick<ReportHealthItem, "id" | "score" | "decision" | "hasUsageInfo">
  >,
  comparison: MonthComparison | null,
  t: Translator = turkish,
): ReportComments {
  const summary = comparison
    ? comparison.deltaMinor === 0
      ? t("Bu ay harcaman geçen ayla aynı.")
      : comparison.deltaMinor > 0
        ? t("Bu ay harcaman geçen aya göre arttı.")
        : t("Bu ay harcaman geçen aya göre azaldı.")
    : "";

  return {
    summary,
    items: health.map((item) => ({
      id: item.id,
      comment: ruleComment(item, t),
    })),
  };
}

export function applyReportComments(
  health: ReportHealthItem[],
  comments: ReportComments,
  t: Translator = turkish,
): { summary: string; health: ReportHealthItem[] } {
  const byId = new Map(comments.items.map((item) => [item.id, item.comment]));
  return {
    summary: clipModelText(comments.summary, REPORT_SUMMARY_MAX),
    health: health.map((item) => ({
      ...item,
      comment: clipModelText(
        byId.get(item.id) ?? ruleComment(item, t),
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
      .filter((item) => allowedIds.has(item.id) && isNumberFree(item.comment))
      .map((item) => ({
        id: item.id,
        comment: clipModelText(item.comment, REPORT_COMMENT_MAX),
      })),
  };
}

export function pickExtremes(health: ReportHealthItem[]): {
  mostValuable: ReportHealthItem | null;
  leastValuable: ReportHealthItem | null;
} {
  // Kullanım bilgisi girilmemiş aboneliğin skoru karşılaştırılmaz.
  const ranked = health
    .filter((item) => item.hasUsageInfo)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      return left.name.localeCompare(right.name, "tr");
    });
  return {
    mostValuable: ranked[0] ?? null,
    leastValuable:
      ranked.length > 1 ? (ranked[ranked.length - 1] ?? null) : null,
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
        name: item.name,
        title: "Bu aboneliği bırakmayı düşünebilirsin",
        reason: "Kullanımına göre bu abonelik şu an az değer veriyor.",
        monthlySaveMinor: item.monthlyMinor,
      });
    }
    if (item.yearlyOffer && item.yearlyOffer.monthlySaveMinor > 0) {
      suggestions.push({
        id: `yearly:${item.id}`,
        name: item.name,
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
          name: item.name,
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
  t?: Translator;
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
    comment: ruleComment(item, input.t ?? turkish),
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

export type ReportMonthRow = {
  monthKey: string;
  totalMinor: number;
  deltaMinor: number;
};

/** Seçilen ayda biten son aylar, aylık karşılıklarıyla. */
export function buildMonthRows(input: {
  monthKey: string;
  historySubs: HistorySubscription[];
  priceHistory: PriceHistoryEntry[];
  rates: FxRates;
  now?: Date;
}): ReportMonthRow[] {
  const totals: Array<{ monthKey: string; totalMinor: number }> = [];
  let key: string | null = input.monthKey;
  while (key && totals.length <= REPORT_COMPARE_MONTHS) {
    const parsed = parseMonthKey(key);
    if (!parsed) {
      break;
    }
    totals.unshift({
      monthKey: key,
      totalMinor: monthlyEquivalentSpend(
        input.historySubs,
        input.priceHistory,
        parsed.year,
        parsed.month,
        input.rates,
        input.now,
      ).totalMinor,
    });
    key = previousMonthKey(key);
  }
  // İlk ay yalnızca farkı hesaplamak içindir.
  return totals.slice(1).map((row, index) => ({
    ...row,
    deltaMinor: row.totalMinor - (totals[index]?.totalMinor ?? 0),
  }));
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
    if (usage.usageCount <= 0) {
      continue;
    }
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
  monthKey: string;
  trend: "up" | "down" | "same" | "unknown";
  subscriptions: Array<{
    id: string;
    service: string;
    plan: string;
    score: number;
    decision: DecisionKind;
    usageCount: number;
    hasUsageInfo: boolean;
  }>;
};

export function buildReportModelPayload(input: {
  locale: string;
  monthKey: string;
  numbers: MonthlyReportNumbers;
  catalogNames: Record<string, string | null>;
  plans: Record<string, string>;
}): ReportModelPayload {
  return {
    locale: input.locale,
    monthKey: input.monthKey,
    trend:
      !input.numbers.comparison || input.numbers.missingRate
        ? "unknown"
        : input.numbers.comparison.deltaMinor > 0
          ? "up"
          : input.numbers.comparison.deltaMinor < 0
            ? "down"
            : "same",
    subscriptions: input.numbers.health.map((item) => ({
      id: item.id,
      service: input.catalogNames[item.id] ?? "custom",
      plan: input.plans[item.id] ?? "",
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
    text.includes("password") ||
    text.includes("salary") ||
    text.includes("maas") ||
    text.includes("maaş")
  );
}
