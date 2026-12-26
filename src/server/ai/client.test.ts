import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ModelPayload } from "@/lib/alternatives";
import {
  generateAlternativeSuggestions,
  isAiConfigured,
  selectedAiProvider,
} from "@/server/ai/client";

vi.mock("server-only", () => ({}));

const { generateText, google } = vi.hoisted(() => ({
  generateText: vi.fn(),
  google: vi.fn((modelId: string) => ({
    provider: "google",
    modelId,
  })),
}));

vi.mock("ai", () => ({
  generateText,
  Output: {
    object: (value: unknown) => value,
  },
}));

vi.mock("@ai-sdk/google", () => ({
  google,
}));

const payload: ModelPayload = {
  locale: "tr",
  isStudent: false,
  currency: "TRY",
  subscriptions: [
    {
      id: "sub-1",
      service: "Netflix",
      plan: "Standart",
      amountMinor: 22999,
      currency: "TRY",
      billingCycle: "MONTHLY",
      usageFrequency: "DAILY",
      usageCount: 20,
    },
  ],
  catalog: [],
};

const ENV_KEYS = [
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "AI_GATEWAY_API_KEY",
  "GEMINI_MODEL",
  "AI_MODEL",
] as const;

const originalEnv: Record<(typeof ENV_KEYS)[number], string | undefined> = {
  GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  AI_GATEWAY_API_KEY: process.env.AI_GATEWAY_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL,
  AI_MODEL: process.env.AI_MODEL,
};

function restoreEnv(): void {
  for (const key of ENV_KEYS) {
    const value = originalEnv[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

describe("YZ sağlayıcı seçimi", () => {
  beforeEach(() => {
    generateText.mockReset();
    google.mockClear();
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.AI_GATEWAY_API_KEY;
    delete process.env.GEMINI_MODEL;
    delete process.env.AI_MODEL;
  });

  afterEach(() => {
    restoreEnv();
  });

  it("Google anahtarı varsa Gemini seçilir", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "google-test-key";
    process.env.AI_GATEWAY_API_KEY = "gateway-test-key";

    expect(isAiConfigured()).toBe(true);
    expect(selectedAiProvider()).toBe("google");

    generateText.mockResolvedValue({
      output: { suggestions: [] },
    });
    await generateAlternativeSuggestions(payload);

    expect(google).toHaveBeenCalledWith("gemini-3.5-flash-lite");
    expect(generateText).toHaveBeenCalledTimes(1);
    expect(generateText.mock.calls[0]?.[0]?.model).toEqual({
      provider: "google",
      modelId: "gemini-3.5-flash-lite",
    });
  });

  it("yalnızca Gateway anahtarı varsa mevcut yol kullanılır", async () => {
    process.env.AI_GATEWAY_API_KEY = "gateway-test-key";
    process.env.AI_MODEL = "google/gemini-2.5-flash";

    expect(isAiConfigured()).toBe(true);
    expect(selectedAiProvider()).toBe("gateway");

    generateText.mockResolvedValue({
      output: { suggestions: [] },
    });
    await generateAlternativeSuggestions(payload);

    expect(google).not.toHaveBeenCalled();
    expect(generateText.mock.calls[0]?.[0]?.model).toBe(
      "google/gemini-2.5-flash",
    );
  });

  it("anahtar yoksa model çağrılmaz", async () => {
    expect(isAiConfigured()).toBe(false);
    expect(selectedAiProvider()).toBeNull();
    await expect(generateAlternativeSuggestions(payload)).resolves.toBeNull();
    expect(generateText).not.toHaveBeenCalled();
  });

  it("hata olursa yalnızca tür ve HTTP kodu loglanır", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "google-test-key";
    const error = Object.assign(new Error("prompt ve google-test-key sızmasın"), {
      name: "AI_APICallError",
      statusCode: 429,
    });
    generateText.mockRejectedValue(error);
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(generateAlternativeSuggestions(payload)).resolves.toBeNull();

    expect(logged).toHaveBeenCalledTimes(1);
    expect(logged.mock.calls[0]).toEqual(["ai_error", "AI_APICallError", 429]);
    const text = JSON.stringify(logged.mock.calls);
    expect(text).not.toContain("google-test-key");
    expect(text).not.toContain("prompt");
    expect(text).not.toContain("Netflix");
    logged.mockRestore();
  });
});
