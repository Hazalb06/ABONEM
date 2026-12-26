import { describe, expect, it } from "vitest";

import {
  aiEndpointStatus,
  buildModelPayload,
  loadCachedOrGenerate,
  buildRuleSuggestions,
  catalogPlanRefs,
  insightFingerprint,
  shareSetupHref,
  payloadContainsForbiddenFields,
  revalidateCachedSuggestions,
  validateLlmSuggestions,
  type AlternativeSubscription,
  type CatalogPlanRef,
} from "@/lib/alternatives";
import type { CatalogPlanHint } from "@/lib/value";

const rates = { base: "TRY" as const };

function plan(
  partial: Partial<CatalogPlanHint> & Pick<CatalogPlanHint, "name">,
): CatalogPlanHint {
  return {
    priceMinor: 5999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    maxMembers: 1,
    isStudent: false,
    checkedAt: "2026-12-23",
    ...partial,
  };
}

function sub(
  partial: Partial<AlternativeSubscription> &
    Pick<AlternativeSubscription, "id">,
): AlternativeSubscription {
  return {
    displayName: "Netflix",
    serviceId: "svc-netflix",
    serviceSlug: "netflix",
    catalogServiceName: "Netflix",
    categorySlug: "video",
    planName: "Standart",
    priceMinor: 22999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    status: "ACTIVE",
    usageFrequency: "DAILY",
    usageCount: 20,
    alreadyShared: false,
    plans: [
      plan({ name: "Standart", priceMinor: 22999 }),
      plan({ name: "Temel", priceMinor: 13999 }),
      plan({
        name: "Öğrenci",
        priceMinor: 7999,
        isStudent: true,
      }),
      plan({
        name: "Yıllık",
        priceMinor: 199999,
        billingCycle: "YEARLY",
      }),
      plan({ name: "Aile", priceMinor: 32999, maxMembers: 4 }),
    ],
    ...partial,
  };
}

function catalog(): CatalogPlanRef[] {
  return catalogPlanRefs([
    {
      id: "svc-netflix",
      slug: "netflix",
      name: "Netflix",
      categorySlug: "video",
      plans: [
        plan({ name: "Standart", priceMinor: 22999 }),
        plan({ name: "Temel", priceMinor: 13999 }),
        plan({ name: "Öğrenci", priceMinor: 7999, isStudent: true }),
        plan({
          name: "Yıllık",
          priceMinor: 199999,
          billingCycle: "YEARLY",
        }),
        plan({ name: "Aile", priceMinor: 32999, maxMembers: 4 }),
        plan({
          name: "Uydurma",
          priceMinor: 100,
          checkedAt: null,
        }),
      ],
    },
    {
      id: "svc-disney",
      slug: "disney-plus",
      name: "Disney+",
      categorySlug: "video",
      plans: [plan({ name: "Standart", priceMinor: 16499 })],
    },
    {
      id: "svc-spotify",
      slug: "spotify",
      name: "Spotify",
      categorySlug: "muzik",
      plans: [plan({ name: "Bireysel", priceMinor: 5999 })],
    },
  ]);
}

describe("validateLlmSuggestions", () => {
  it("katalogda olmayan fiyatı ve servisi atar", () => {
    const result = validateLlmSuggestions({
      raw: {
        suggestions: [
          {
            kind: "CHEAPER_PLAN",
            subscriptionId: "sub-1",
            targetServiceSlug: "netflix",
            targetPlanName: "Hayali Plan",
            rotation: null,
            title: "Hayali indirim",
            reason: "Olmayan plan",
            confidence: "high",
          },
          {
            kind: "SUBSTITUTE",
            subscriptionId: "sub-1",
            targetServiceSlug: "olmayan-servis",
            targetPlanName: "Standart",
            rotation: null,
            title: "Olmayan servis",
            reason: "Katalog dışı",
            confidence: "high",
          },
        ],
      },
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: false,
      rates,
    });

    expect(result).toEqual([]);
  });

  it("doğrulanmamış planı önermez", () => {
    const result = validateLlmSuggestions({
      raw: {
        suggestions: [
          {
            kind: "CHEAPER_PLAN",
            subscriptionId: "sub-1",
            targetServiceSlug: "netflix",
            targetPlanName: "Uydurma",
            rotation: null,
            title: "Uydurma plan",
            reason: "Fiyat doğrulanmadı",
            confidence: "low",
          },
        ],
      },
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: true,
      rates,
    });

    expect(result).toEqual([]);
  });

  it("öğrenci planını yalnızca öğrenciye bırakır", () => {
    const raw = {
      suggestions: [
        {
          kind: "STUDENT_PLAN" as const,
          subscriptionId: "sub-1",
          targetServiceSlug: "netflix",
          targetPlanName: "Öğrenci",
          rotation: null,
          title: "Öğrenci planı",
          reason: "Daha ucuz",
          confidence: "high" as const,
        },
      ],
    };

    expect(
      validateLlmSuggestions({
        raw,
        subscriptions: [sub({ id: "sub-1" })],
        catalogPlans: catalog(),
        isStudent: false,
        rates,
      }),
    ).toEqual([]);

    const allowed = validateLlmSuggestions({
      raw,
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: true,
      rates,
    });
    expect(allowed).toHaveLength(1);
    expect(allowed[0]?.monthlySaveMinor).toBe(22999 - 7999);
  });

  it("tasarrufu katalogdan yeniden hesaplar", () => {
    const result = validateLlmSuggestions({
      raw: {
        suggestions: [
          {
            kind: "CHEAPER_PLAN",
            subscriptionId: "sub-1",
            targetServiceSlug: "netflix",
            targetPlanName: "Temel",
            rotation: null,
            title: "Temel plana geç",
            reason: "Aynı serviste daha ucuz plan var",
            confidence: "high",
          },
        ],
      },
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: false,
      rates,
    });

    expect(result[0]?.monthlySaveMinor).toBe(9000);
  });

  it("SHARE önerisinde kaydı değiştirmez ve apply boş kalır", () => {
    const result = validateLlmSuggestions({
      raw: {
        suggestions: [
          {
            kind: "SHARE",
            subscriptionId: "sub-1",
            targetServiceSlug: "netflix",
            targetPlanName: "Aile",
            rotation: null,
            title: "Aile planıyla paylaş",
            reason: "Kişi başı daha ucuz",
            confidence: "medium",
          },
        ],
      },
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: false,
      rates,
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.kind).toBe("SHARE");
    expect(result[0]?.apply).toBeNull();
    expect(result[0]?.monthlySaveMinor).toBe(22999 - 8250);
    expect(shareSetupHref("sub-1")).toBe("/abonelikler/sub-1#ortak-abonelik");
  });
});

describe("model payload", () => {
  it("özel servis adını ve kişisel alanı göndermez", () => {
    const payload = buildModelPayload({
      locale: "tr",
      isStudent: false,
      currency: "TRY",
      subscriptions: [
        sub({
          id: "sub-1",
          displayName: "Gizli özel ad",
          catalogServiceName: null,
          serviceSlug: null,
          serviceId: null,
        }),
      ],
      catalog: [],
    });

    expect(payload.subscriptions[0]?.service).toBe("custom");
    expect(JSON.stringify(payload)).not.toContain("Gizli özel ad");
    expect(payloadContainsForbiddenFields(payload)).toBe(false);
    expect(payload.subscriptions[0]).toEqual({
      id: "sub-1",
      service: "custom",
      plan: "Standart",
      amountMinor: 22999,
      currency: "TRY",
      billingCycle: "MONTHLY",
      usageFrequency: "DAILY",
      usageCount: 20,
    });
  });
});

describe("önbellek parmak izi", () => {
  const base = {
    locale: "tr",
    isStudent: false,
    currency: "TRY" as const,
    ratesDateIso: "2026-12-24",
    rates: { USD: "34.5" },
    catalog: [
      {
        slug: "netflix",
        plans: [
          {
            name: "Standart",
            priceMinor: 22999,
            currency: "TRY",
            billingCycle: "MONTHLY",
            checkedAt: "2026-12-23",
            isStudent: false,
          },
        ],
      },
    ],
    subscriptions: [
      {
        id: "sub-1",
        serviceId: "svc-netflix",
        planName: "Standart",
        priceMinor: 22999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        status: "ACTIVE",
        usageFrequency: "DAILY",
        usageCount: 20,
      },
    ],
  };

  it("aynı girdide aynı kalır, kullanım veya dil değişince değişir", () => {
    const first = insightFingerprint(base);
    expect(insightFingerprint(base)).toBe(first);
    expect(
      insightFingerprint({
        ...base,
        subscriptions: [{ ...base.subscriptions[0]!, usageCount: 2 }],
      }),
    ).not.toBe(first);
    expect(insightFingerprint({ ...base, locale: "en" })).not.toBe(first);
    expect(
      insightFingerprint({
        ...base,
        catalog: [
          {
            slug: "netflix",
            plans: [
              {
                ...base.catalog[0]!.plans[0]!,
                priceMinor: 24999,
              },
            ],
          },
        ],
      }),
    ).not.toBe(first);
  });
});

describe("kural tabanlı yedek", () => {
  it("tek abonelikte de çalışır", () => {
    const suggestions = buildRuleSuggestions(
      [
        sub({
          id: "sub-1",
          usageFrequency: "NEVER",
          usageCount: 0,
        }),
      ],
      rates,
      new Date("2026-12-23T12:00:00.000Z"),
    );
    expect(suggestions.some((item) => item.kind === "CANCEL")).toBe(true);
    expect(suggestions[0]?.source).toBe("rules");
  });

  it("zaten en ucuz plandaysa boş döner", () => {
    const suggestions = buildRuleSuggestions(
      [
        sub({
          id: "sub-1",
          planName: "Temel",
          priceMinor: 13999,
          usageFrequency: "DAILY",
          usageCount: 25,
          plans: [plan({ name: "Temel", priceMinor: 13999 })],
        }),
      ],
      rates,
      new Date("2026-12-23T12:00:00.000Z"),
    );
    expect(suggestions).toEqual([]);
  });

  it("kural SHARE önerisinde apply boş kalır", () => {
    const suggestions = buildRuleSuggestions(
      [
        sub({
          id: "sub-1",
          usageFrequency: "DAILY",
          usageCount: 25,
        }),
      ],
      rates,
      new Date("2026-12-23T12:00:00.000Z"),
    );
    const share = suggestions.find((item) => item.kind === "SHARE");
    expect(share).toBeDefined();
    expect(share?.apply).toBeNull();
    expect(share?.monthlySaveMinor).toBeGreaterThan(0);
  });
});

describe("önbellek yeniden doğrulama", () => {
  it("önbellekteki katalog dışı öneriyi atar", () => {
    const result = revalidateCachedSuggestions({
      payload: {
        source: "ai",
        suggestions: [
          {
            id: "CHEAPER_PLAN:sub-1:netflix:Hayali",
            kind: "CHEAPER_PLAN",
            subscriptionId: "sub-1",
            displayName: "Netflix",
            title: "Hayali",
            reason: "Yok",
            monthlySaveMinor: 99999,
            confidence: "high",
            source: "ai",
            targetServiceSlug: "netflix",
            targetPlanName: "Hayali",
            rotation: null,
            apply: {
              type: "PLAN",
              subscriptionId: "sub-1",
              serviceId: "svc-netflix",
              planName: "Hayali",
            },
          },
        ],
      },
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: false,
      rates,
    });
    expect(result).toEqual([]);
  });

  it("önbellekteki SHARE önerisinin apply alanını boşaltır", () => {
    const result = revalidateCachedSuggestions({
      payload: {
        source: "rules",
        suggestions: [
          {
            id: "SHARE:sub-1:netflix:Aile",
            kind: "SHARE",
            subscriptionId: "sub-1",
            displayName: "Netflix",
            title: "Aile planıyla paylaşmayı düşünebilirsin",
            reason: "Kişi başı maliyet aile planında daha düşük.",
            monthlySaveMinor: 14749,
            confidence: "medium",
            source: "rules",
            targetServiceSlug: "netflix",
            targetPlanName: "Aile",
            rotation: null,
            apply: {
              type: "PLAN",
              subscriptionId: "sub-1",
              serviceId: "svc-netflix",
              planName: "Aile",
            },
          },
        ],
      },
      subscriptions: [sub({ id: "sub-1" })],
      catalogPlans: catalog(),
      isStudent: false,
      rates,
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.apply).toBeNull();
  });
});

describe("önbellek", () => {
  it("ikinci istekte üreticiyi çağırmaz", async () => {
    let generateCount = 0;
    let stored: { ok: true } | null = null;

    const first = await loadCachedOrGenerate({
      read: async () => stored,
      generate: async () => {
        generateCount += 1;
        return { ok: true as const };
      },
      write: async (value) => {
        stored = value;
      },
    });
    const second = await loadCachedOrGenerate({
      read: async () => stored,
      generate: async () => {
        generateCount += 1;
        return { ok: true as const };
      },
      write: async (value) => {
        stored = value;
      },
    });

    expect(first.fromCache).toBe(false);
    expect(second.fromCache).toBe(true);
    expect(generateCount).toBe(1);
  });
});

describe("uç nokta yetkisi", () => {
  it("ücretsiz kullanıcıya 403 verir", () => {
    expect(aiEndpointStatus({ loggedIn: false, premium: false })).toBe(401);
    expect(aiEndpointStatus({ loggedIn: true, premium: false })).toBe(403);
    expect(aiEndpointStatus({ loggedIn: true, premium: true })).toBe(200);
  });
});
