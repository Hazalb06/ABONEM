import "server-only";

import { generateText, Output } from "ai";

import { llmOutputSchema, type LlmSuggestion } from "@/lib/alternatives";
import {
  ALTERNATIVES_INSTRUCTIONS,
  buildAlternativesPrompt,
} from "@/server/ai/prompts/alternatives.v1";
import type { ModelPayload } from "@/lib/alternatives";

export const AI_TIMEOUT_MS = 20_000;
export const DEFAULT_AI_MODEL = "google/gemini-2.5-flash";

export function isAiConfigured(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY?.trim());
}

export function aiModelName(): string {
  const configured = process.env.AI_MODEL?.trim();
  return configured || DEFAULT_AI_MODEL;
}

export function dailyQuotaLimit(): number {
  const raw = Number(process.env.AI_DAILY_QUOTA ?? "10");
  if (!Number.isInteger(raw) || raw <= 0) {
    return 10;
  }
  return raw;
}

export async function generateAlternativeSuggestions(
  payload: ModelPayload,
): Promise<LlmSuggestion[] | null> {
  if (!isAiConfigured()) {
    return null;
  }

  try {
    const result = await generateText({
      model: aiModelName(),
      instructions: ALTERNATIVES_INSTRUCTIONS,
      prompt: buildAlternativesPrompt(payload),
      output: Output.object({
        name: "AlternativeSuggestions",
        description: "Katalogla sınırlı abonelik tasarruf önerileri",
        schema: llmOutputSchema,
      }),
      timeout: AI_TIMEOUT_MS,
      maxRetries: 0,
    });

    return result.output.suggestions;
  } catch {
    return null;
  }
}
