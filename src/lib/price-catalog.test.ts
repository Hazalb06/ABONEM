import { describe, expect, it } from "vitest";

import priceFile from "../../data/fiyatlar.json";
import serviceFile from "../../data/servisler.json";
import { CATEGORY_SLUGS } from "@/lib/category-chart";
import {
  checkedAtDate,
  isSuspiciousChange,
  isVerifiedPriceDate,
  parsePriceCatalog,
  priceChangeCopy,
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

  it("kuruşlu fiyatı doğru çevirir", () => {
    const netflix = catalog.find((service) => service.slug === "netflix");
    expect(netflix?.plans[0]?.priceMinor).toBe(25999);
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
});
