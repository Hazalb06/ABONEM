import "server-only";

import { google } from "@ai-sdk/google";
import { generateText, Output, streamText } from "ai";

import { llmOutputSchema, type LlmSuggestion } from "@/lib/alternatives";
import type { AssistantModelPayload } from "@/lib/assistant";
import {
  reportCommentSchema,
  type ReportComments,
  type ReportModelPayload,
} from "@/lib/report";
import {
  ALTERNATIVES_INSTRUCTIONS,
  buildAlternativesPrompt,
} from "@/server/ai/prompts/alternatives.v1";
import {
  ASSISTANT_INSTRUCTIONS,
  buildAssistantPrompt,
} from "@/server/ai/prompts/assistant.v1";
import {
  REPORT_INSTRUCTIONS,
  buildReportPrompt,
} from "@/server/ai/prompts/report.v1";
import type { ModelPayload } from "@/lib/alternatives";

export const AI_TIMEOUT_MS = 20_000;
export const DEFAULT_AI_MODEL = "google/gemini-2.5-flash";
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export type AiProviderKind = "google" | "gateway";

function envValue(name: string): string {
  return process.env[name]?.trim() ?? "";
}

function googleApiKeyConfigured(): boolean {
  return Boolean(envValue("GOOGLE_GENERATIVE_AI_API_KEY"));
}

function gatewayApiKeyConfigured(): boolean {
  return Boolean(envValue("AI_GATEWAY_API_KEY"));
}

export function isAiConfigured(): boolean {
  return googleApiKeyConfigured() || gatewayApiKeyConfigured();
}

export function selectedAiProvider(): AiProviderKind | null {
  if (googleApiKeyConfigured()) {
    return "google";
  }
  if (gatewayApiKeyConfigured()) {
    return "gateway";
  }
  return null;
}

export function geminiModelName(): string {
  return envValue("GEMINI_MODEL") || DEFAULT_GEMINI_MODEL;
}

export function aiModelName(): string {
  const configured = envValue("AI_MODEL");
  return configured || DEFAULT_AI_MODEL;
}

export function dailyQuotaLimit(): number {
  const raw = Number(process.env.AI_DAILY_QUOTA ?? "10");
  if (!Number.isInteger(raw) || raw <= 0) {
    return 10;
  }
  return raw;
}

export function aiErrorLogFields(error: unknown): {
  name: string;
  status: number | null;
} {
  const seen = new Set<unknown>();
  let current: unknown = error;
  let name = "unknown";
  let status: number | null = null;

  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    if ("name" in current && typeof current.name === "string" && current.name) {
      name = current.name;
    }
    if ("statusCode" in current && typeof current.statusCode === "number") {
      status = current.statusCode;
    } else if (
      status === null &&
      "status" in current &&
      typeof current.status === "number"
    ) {
      status = current.status;
    }
    current = "cause" in current ? current.cause : undefined;
  }

  return { name, status };
}

function languageModel() {
  if (selectedAiProvider() === "google") {
    return google(geminiModelName());
  }
  return aiModelName();
}

function logAiFailure(error: unknown): void {
  const { name, status } = aiErrorLogFields(error);
  console.error("ai_error", name, status ?? "none");
}

export async function generateAlternativeSuggestions(
  payload: ModelPayload,
): Promise<LlmSuggestion[] | null> {
  if (!isAiConfigured()) {
    return null;
  }

  try {
    const result = await generateText({
      model: languageModel(),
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
  } catch (error) {
    logAiFailure(error);
    return null;
  }
}

export async function generateReportComments(
  payload: ReportModelPayload,
): Promise<ReportComments | null> {
  if (!isAiConfigured()) {
    return null;
  }

  try {
    const result = await generateText({
      model: languageModel(),
      instructions: REPORT_INSTRUCTIONS,
      prompt: buildReportPrompt(payload),
      output: Output.object({
        name: "MonthlyReportComments",
        description: "Aylık tasarruf raporu için kısa yorumlar",
        schema: reportCommentSchema,
      }),
      timeout: AI_TIMEOUT_MS,
      maxRetries: 0,
    });

    return result.output;
  } catch (error) {
    logAiFailure(error);
    return null;
  }
}

/** Yanıtı parça parça verir. Hata olursa sessizce biter; çağıran boşluğu doldurur. */
export async function* streamAssistantAnswer(
  payload: AssistantModelPayload,
  question: string,
): AsyncGenerator<string> {
  try {
    const result = streamText({
      model: languageModel(),
      instructions: ASSISTANT_INSTRUCTIONS,
      prompt: buildAssistantPrompt(payload, question),
      timeout: AI_TIMEOUT_MS,
      maxOutputTokens: 1000,
      maxRetries: 0,
      onError: ({ error }) => {
        logAiFailure(error);
      },
    });
    yield* result.textStream;
  } catch (error) {
    logAiFailure(error);
  }
}
