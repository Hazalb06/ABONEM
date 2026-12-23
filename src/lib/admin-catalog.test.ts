import { describe, expect, it } from "vitest";

import {
  adminCatalogHref,
  catalogPageCount,
  clampCatalogPage,
  parseAdminCatalogQuery,
} from "@/lib/admin-catalog";

describe("yönetici katalog listesi", () => {
  it("aramayı kısaltır ve geçersiz sayfayı 1 yapar", () => {
    expect(parseAdminCatalogQuery({ ara: "  Netflix  ", sayfa: "0" })).toEqual({
      query: "Netflix",
      page: 1,
    });
    expect(parseAdminCatalogQuery({ sayfa: "abc" }).page).toBe(1);
  });

  it("sonuçları sayfalara böler", () => {
    expect(catalogPageCount(0)).toBe(1);
    expect(catalogPageCount(20)).toBe(1);
    expect(catalogPageCount(21)).toBe(2);
    expect(clampCatalogPage(9, 21)).toBe(2);
  });

  it("arama ve sayfa bağlantısını kurar", () => {
    expect(adminCatalogHref("", 1)).toBe("/yonetim/katalog");
    expect(adminCatalogHref("Spotify", 2)).toBe(
      "/yonetim/katalog?ara=Spotify&sayfa=2",
    );
  });
});
