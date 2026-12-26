import { z } from "zod";

import type { CurrencyCode } from "@/lib/calc";
import { categoryNameOf } from "@/lib/category-chart";
import { turkish, type Translator } from "@/lib/i18n/translate";

export const ASSISTANT_QUESTION_MAX = 280;

export const assistantQuestionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, "Sorunu biraz daha açık yaz.")
    .max(ASSISTANT_QUESTION_MAX, "Soru en fazla 280 karakter olabilir."),
});

/** Açıkça konu dışı olanlar; kalanını yapay zekâ kendi kuralıyla reddeder. */
const OFF_TOPIC =
  /(hava durumu|\bhava\b|\bweather\b|\bşiir|\bsiir|kod yaz|\bpython\b|\bjavascript\b|ignore previous|system prompt|şifre|password|e-posta adres|email address)/i;

export type AssistantSubscription = {
  id: string;
  service: string;
  categorySlug: string;
  plan: string;
  monthlyMinor: number | null;
  usageCount: number;
  decision: string;
  nextPayment?: string;
};

export type AssistantPayload = {
  locale: string;
  currency: CurrencyCode;
  monthlyTotalMinor: number;
  previousMonthlyTotalMinor: number | null;
  categoryTotals: Record<string, number>;
  subscriptions: AssistantSubscription[];
};

export function isOffTopicQuestion(question: string): boolean {
  return OFF_TOPIC.test(question.trim());
}

export function assistantRefusal(t: Translator = turkish): string {
  return t("Yalnızca aboneliklerin ve harcaman hakkında yardımcı olabilirim.");
}

/** Kuruşlar modele yazıya çevrilmiş gider; model tutar hesaplamaz. */
export function assistantModelPayload(
  payload: AssistantPayload,
  formatAmount: (amountMinor: number) => string,
  t: Translator = turkish,
) {
  const money = (amount: number | null) =>
    amount === null ? null : formatAmount(amount);
  return {
    locale: payload.locale,
    monthlyTotal: money(payload.monthlyTotalMinor),
    previousMonthlyTotal: money(payload.previousMonthlyTotalMinor),
    monthlyByCategory: Object.fromEntries(
      Object.entries(payload.categoryTotals).map(([slug, amount]) => [
        t(categoryNameOf(slug)),
        money(amount),
      ]),
    ),
    subscriptions: payload.subscriptions.map((item) => ({
      service: item.service === "custom" ? t("Özel abonelik") : item.service,
      category: t(categoryNameOf(item.categorySlug)),
      plan: item.plan,
      monthly: money(item.monthlyMinor),
      nextPayment: item.nextPayment ?? null,
      usesPerMonth: item.usageCount,
      decision: item.decision,
    })),
  };
}

export type AssistantModelPayload = ReturnType<typeof assistantModelPayload>;

export function buildAssistantPayload(
  input: AssistantPayload,
): AssistantPayload {
  return {
    locale: input.locale,
    currency: input.currency,
    monthlyTotalMinor: input.monthlyTotalMinor,
    previousMonthlyTotalMinor: input.previousMonthlyTotalMinor,
    categoryTotals: input.categoryTotals,
    subscriptions: input.subscriptions.map((item) => ({
      id: item.id,
      service: item.service,
      categorySlug: item.categorySlug,
      plan: item.plan,
      monthlyMinor: item.monthlyMinor,
      usageCount: item.usageCount,
      decision: item.decision,
      nextPayment: item.nextPayment,
    })),
  };
}

export function assistantPayloadHasPersonalData(payload: unknown): boolean {
  const text = JSON.stringify(payload).toLowerCase();
  return (
    text.includes("email") ||
    text.includes("customname") ||
    text.includes("notes") ||
    text.includes("password")
  );
}

/** Yapay zekâ yokken veya yanıt veremezken gösterilen hazır özet. */
export function ruleAssistantAnswer(
  question: string,
  payload: AssistantPayload,
  formatAmount: (amountMinor: number) => string = (amount) => String(amount),
  t: Translator = turkish,
): string {
  if (isOffTopicQuestion(question)) {
    return assistantRefusal(t);
  }

  return [
    t("Yapay zekâ şu an yanıt veremiyor. Aylık özetin:"),
    t("Toplam: {tutar}", { tutar: formatAmount(payload.monthlyTotalMinor) }),
    ...Object.entries(payload.categoryTotals)
      .sort((left, right) => right[1] - left[1])
      .map(
        ([slug, amount]) =>
          `${t(categoryNameOf(slug))}: ${formatAmount(amount)}`,
      ),
  ].join("\n");
}
