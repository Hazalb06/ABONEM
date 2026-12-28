import { describe, expect, it } from "vitest";

import priceFile from "../../data/fiyatlar.json";
import serviceFile from "../../data/servisler.json";
import { CATEGORY_SLUGS } from "@/lib/category-chart";
import {
  checkedAtDate,
  isSuspiciousChange,
  isVerifiedPriceDate,
  adminCatalogSaveKind,
  catalogCheckCopy,
  parsePriceCatalog,
  priceChangeCopy,
  pricePercentChange,
  priceUpdateCopy,
  shouldApplyCatalogPrice,
} from "@/lib/price-catalog";

const base = {
  priceMinor: 5500,
  currency: "TRY" as const,
  billingCycle: "MONTHLY" as const,
};

describe("data/fiyatlar.json", () => {
  const catalog = parsePriceCatalog(priceFile);

  it("geçerlidir ve servisler tekrar etmez", () => {
    const slugs = catalog.map((service) => service.slug);
    expect(slugs.length).toBeGreaterThanOrEqual(25);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("servis listesiyle birebir eşleşir", () => {
    expect(serviceFile.map((service) => service.slug).sort()).toEqual(
      catalog.map((service) => service.slug).sort(),
    );
    const names = serviceFile.map((service) => service.name);
    expect(new Set(names).size).toBe(names.length);
    for (const service of serviceFile) {
      expect(CATEGORY_SLUGS).toContain(service.categorySlug);
    }
  });

  it("plan adları servis içinde tekrar etmez", () => {
    for (const service of catalog) {
      const names = service.plans.map((plan) => plan.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("yeni doğrulanan her fiyatın kaynağı vardır", () => {
    for (const service of catalog) {
      for (const plan of service.plans) {
        if (plan.checkedAt && plan.checkedAt >= "2026-12-29") {
          expect(plan.source, `${service.slug} ${plan.name}`).toMatch(
            /^https:\/\//,
          );
        }
      }
    }
  });

  it("kişiye göre değişen ödemelerde sabit fiyat tutmaz", () => {
    const direct = catalog.filter((service) => service.directAmount);
    expect(direct.map((service) => service.slug)).toContain("kira");
    for (const service of direct) {
      for (const plan of service.plans) {
        expect(
          plan.checkedAt === null || plan.isStartingPrice,
          `${service.slug} ${plan.name}`,
        ).toBe(true);
      }
    }
  });

  it("üyeliği olmayan mağazaları ve iCloud+ içindeki servisleri kapatır", () => {
    for (const slug of ["ikea", "sephora", "apple-tv-plus", "apple-arcade"]) {
      const service = catalog.find((item) => item.slug === slug);
      expect(
        service?.plans.every((plan) => plan.isClosed),
        slug,
      ).toBe(true);
    }
  });

  it("Deezer fiyatlarını TL olarak tutar", () => {
    const deezer = catalog.find((service) => service.slug === "deezer");
    const priced = deezer?.plans.filter((plan) => plan.checkedAt) ?? [];
    expect(priced.length).toBeGreaterThan(0);
    expect(priced.every((plan) => plan.currency === "TRY")).toBe(true);
  });

  it("doğrulanmamış başlangıç fiyatını reddeder", () => {
    expect(() =>
      parsePriceCatalog({
        updatedAt: "2026-12-29",
        services: [
          {
            slug: "ornek",
            plans: [
              {
                name: "Aylık",
                price: null,
                currency: "TRY",
                billingCycle: "MONTHLY",
                checkedAt: null,
                isStartingPrice: true,
              },
            ],
          },
        ],
      }),
    ).toThrow();
  });

  it("kuruşlu fiyatı doğru çevirir", () => {
    const netflix = catalog.find((service) => service.slug === "netflix");
    expect(netflix?.plans[0]?.priceMinor).toBe(25999);
  });
});

describe("data/servisler.json iptal bilgisi", () => {
  it("her serviste iptal adımı vardır", () => {
    for (const service of serviceFile) {
      expect(service.cancelSteps?.trim().length).toBeGreaterThan(0);
    }
  });

  it("iptal adresi varsa https olur", () => {
    for (const service of serviceFile) {
      if (!service.cancelUrl) continue;
      expect(service.cancelUrl.startsWith("https://")).toBe(true);
    }
  });
});

describe("fiyat değişimi", () => {
  it("olağan zammı kabul eder", () => {
    expect(isSuspiciousChange(base, { ...base, priceMinor: 6000 })).toBe(false);
  });

  it("yazım hatası olabilecek değişimi durdurur", () => {
    expect(isSuspiciousChange(base, { ...base, priceMinor: 600000 })).toBe(
      true,
    );
    expect(isSuspiciousChange(base, { ...base, priceMinor: 0 })).toBe(true);
    expect(isSuspiciousChange(base, { ...base, currency: "USD" })).toBe(true);
  });

  it("doğrulanmamış fiyatı ayırır", () => {
    expect(isVerifiedPriceDate(checkedAtDate(null))).toBe(false);
    expect(isVerifiedPriceDate(checkedAtDate("2026-12-23"))).toBe(true);
  });

  it("bildirim metnini yazar", () => {
    const copy = priceChangeCopy({
      serviceName: "Spotify",
      planName: "Öğrenci",
      currency: "TRY",
      newPriceMinor: 6000,
      userPriceMinor: 3299,
    });
    expect(copy.title).toBe("Spotify Öğrenci fiyatı 60,00 ₺ oldu");
    expect(copy.body).toContain("32,99 ₺");
  });

  it("zam bildirimine yıllık farkı ekler", () => {
    const copy = priceChangeCopy({
      serviceName: "Spotify",
      planName: "Bireysel",
      currency: "TRY",
      newPriceMinor: 7999,
      userPriceMinor: 5999,
      billingCycle: "MONTHLY",
    });
    expect(copy.body).toContain("Yılda");
    expect(copy.body).toContain("240,00 ₺");
  });

  it("zam ve indirim metnini yıllık etkiyle yazar", () => {
    expect(pricePercentChange(5999, 7999)).toBe(33);
    const increase = priceUpdateCopy({
      serviceName: "Spotify",
      currency: "TRY",
      oldPriceMinor: 5999,
      newPriceMinor: 7999,
      yearlyImpactMinor: 24000,
    });
    expect(increase.title).toBe("Spotify fiyatı 59,99 ₺ → 79,99 ₺ (%33)");
    expect(increase.body).toBe("Yıllık etkisi: +240,00 ₺");

    const drop = priceUpdateCopy({
      serviceName: "Spotify",
      currency: "TRY",
      oldPriceMinor: 7999,
      newPriceMinor: 5999,
      yearlyImpactMinor: -24000,
    });
    expect(drop.title).toContain("indi");
    expect(drop.body).toBe("Yıllık etkisi: −240,00 ₺");
  });

  it("katalog kontrol bildirimini yazar", () => {
    const copy = catalogCheckCopy({
      serviceName: "Spotify",
      planName: "Bireysel",
    });
    expect(copy.title).toContain("kontrol et");
  });

  it("yönetici fiyatını yalnızca daha yeni kontrol tarihinde ezer", () => {
    const adminDate = new Date("2026-12-23T00:00:00.000Z");
    expect(
      shouldApplyCatalogPrice({
        catalogCheckedAt: "2026-12-24",
        currentPriceUpdatedAt: adminDate,
      }),
    ).toBe(true);
    expect(
      shouldApplyCatalogPrice({
        catalogCheckedAt: "2026-12-23",
        currentPriceUpdatedAt: adminDate,
      }),
    ).toBe(false);
    expect(
      shouldApplyCatalogPrice({
        catalogCheckedAt: "2026-12-22",
        currentPriceUpdatedAt: adminDate,
      }),
    ).toBe(false);
    expect(
      shouldApplyCatalogPrice({
        catalogCheckedAt: null,
        currentPriceUpdatedAt: adminDate,
      }),
    ).toBe(false);
  });

  it("doğrulanmamış planda aynı fiyatı doğrular", () => {
    expect(
      adminCatalogSaveKind({
        currentPriceMinor: 0,
        nextPriceMinor: 0,
        verified: false,
      }),
    ).toBe("verify");
    expect(
      adminCatalogSaveKind({
        currentPriceMinor: 5999,
        nextPriceMinor: 5999,
        verified: true,
      }),
    ).toBe("unchanged");
    expect(
      adminCatalogSaveKind({
        currentPriceMinor: 5999,
        nextPriceMinor: 7999,
        verified: true,
      }),
    ).toBe("update");
  });
});
