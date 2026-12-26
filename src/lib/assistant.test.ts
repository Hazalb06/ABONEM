import { describe, expect, it } from "vitest";

import {
  assistantModelPayload,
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
    for (const question of [
      "Müzik için ne kadar ödüyorum?",
      "En pahalı aboneliğim hangisi?",
      "How much do I pay for music?",
    ]) {
      expect(isOffTopicQuestion(question)).toBe(false);
    }
  });

  it("modele kuruş değil hazır yazılmış tutar verir", () => {
    const model = assistantModelPayload(payload, (n) => `${n / 100} ₺`);
    expect(model.monthlyTotal).toBe("289.98 ₺");
    expect(model.monthlyByCategory).toMatchObject({ Müzik: "59.99 ₺" });
    expect(JSON.stringify(model)).not.toContain("28998");
  });

  it("yapay zekâ yoksa kategori özetini gösterir", () => {
    expect(
      ruleAssistantAnswer("Ne kadar?", payload, (n) => `${n / 100} ₺`),
    ).toContain("Müzik: 59.99 ₺");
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
