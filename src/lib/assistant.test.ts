import { describe, expect, it } from "vitest";

import {
  assistantPayloadHasPersonalData,
  assistantRefusal,
  buildAssistantPayload,
  isOffTopicQuestion,
  ruleAssistantAnswer,
} from "@/lib/assistant";

const payload = buildAssistantPayload({
  locale: "tr",
  currency: "TRY",
  monthlyTotalMinor: 28998,
  previousMonthlyTotalMinor: 22999,
  categoryTotals: { muzik: 5999, video: 22999 },
  subscriptions: [
    {
      id: "sub-1",
      service: "Spotify",
      categorySlug: "muzik",
      plan: "Bireysel",
      monthlyMinor: 5999,
      usageCount: 12,
      decision: "KEEP",
    },
  ],
});

describe("Abonem'e sor", () => {
  it("konu dışı soruyu reddeder", () => {
    expect(isOffTopicQuestion("Bugün hava nasıl?")).toBe(true);
    expect(ruleAssistantAnswer("Bugün hava nasıl?", payload)).toBe(
      assistantRefusal(),
    );
  });

  it("müzik harcaması sorusunu kabul eder", () => {
    expect(isOffTopicQuestion("Müzik için ne kadar ödüyorum?")).toBe(false);
  });

  it("modele kişisel alan göndermez", () => {
    expect(assistantPayloadHasPersonalData(payload)).toBe(false);
    expect(
      assistantPayloadHasPersonalData({
        ...payload,
        email: "hazal@ornek.com",
        customName: "Gizli ad",
        notes: "not",
      }),
    ).toBe(true);
  });
});
