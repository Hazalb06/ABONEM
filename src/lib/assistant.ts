import { z } from "zod";

import type { CurrencyCode } from "@/lib/calc";
import { clipModelText } from "@/lib/alternatives";

export const ASSISTANT_QUESTION_MAX = 280;
export const ASSISTANT_ANSWER_MAX = 1200;

export const assistantQuestionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, "Sorunu biraz daha açık yaz.")
    .max(ASSISTANT_QUESTION_MAX, "Soru en fazla 280 karakter olabilir."),
});

const OFF_TOPIC =
  /\b(hava durumu|siir|şiir|kod yaz|python|javascript|ignore previous|system prompt|şifre|password|e-posta adres|email address)\b/i;

const ON_TOPIC =
  /(abonelik|harcama|ödeme|odeme|müzik|muzik|video|netflix|spotify|aylık|aylik|yıllık|yillik|premium|tasarruf|kategori|bırak|birak|kullanım|kullanim|fiyat|bütçe|butce|pay|kaç|kac|ne kadar|toplam|öner|oner)/i;

export type AssistantSubscription = {
  id: string;
  service: string;
  categorySlug: string;
  plan: string;
  monthlyMinor: number | null;
  usageCount: number;
  decision: string;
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
  const text = question.trim();
  if (OFF_TOPIC.test(text)) {
    return true;
  }
  return !ON_TOPIC.test(text);
}

export function assistantRefusal(): string {
  return "Bu asistan yalnızca senin aboneliklerin ve harcaman hakkında konuşur. Abonelik, kategori veya tutarla ilgili bir soru sorabilirsin.";
}

export function buildAssistantPayload(input: AssistantPayload): AssistantPayload {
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

export function clipAssistantAnswer(value: string): string {
  return clipModelText(value, ASSISTANT_ANSWER_MAX);
}

export function ruleAssistantAnswer(
  question: string,
  payload: AssistantPayload,
  formatAmount: (amountMinor: number) => string = (amount) => String(amount),
): string {
  if (isOffTopicQuestion(question)) {
    return assistantRefusal();
  }

  const music = payload.categoryTotals.muzik;
  if (/müzik|muzik/i.test(question) && music !== undefined) {
    return `Müzik kategorisinde aylık eşdeğer toplam ${formatAmount(music)}.`;
  }

  return `Bu ay aylık eşdeğer toplamın ${formatAmount(payload.monthlyTotalMinor)}. Ayrıntı için tasarruf raporuna bakabilirsin.`;
}
