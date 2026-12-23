import { formatPriceInput } from "@/lib/subscription";

export const ADMIN_CATALOG_PAGE_SIZE = 20;
export const ADMIN_CATALOG_QUERY_MAX = 80;

export function parseAdminCatalogQuery(input: {
  ara?: string;
  sayfa?: string;
}): { query: string; page: number } {
  const query = (input.ara ?? "").trim().slice(0, ADMIN_CATALOG_QUERY_MAX);
  const parsed = Number.parseInt(input.sayfa ?? "1", 10);
  const page = Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  return { query, page };
}

export function catalogPageCount(
  total: number,
  pageSize: number = ADMIN_CATALOG_PAGE_SIZE,
): number {
  if (total <= 0) {
    return 1;
  }
  return Math.ceil(total / pageSize);
}

export function clampCatalogPage(
  page: number,
  total: number,
  pageSize: number = ADMIN_CATALOG_PAGE_SIZE,
): number {
  return Math.min(Math.max(page, 1), catalogPageCount(total, pageSize));
}

export function adminCatalogHref(query: string, page: number): string {
  const params = new URLSearchParams();
  if (query) {
    params.set("ara", query);
  }
  if (page > 1) {
    params.set("sayfa", String(page));
  }
  const search = params.toString();
  return search ? `/yonetim/katalog?${search}` : "/yonetim/katalog";
}

/** Doğrulanmamış planın fiyat kutusu boş gelir; 0,00 yazılmaz. */
export function catalogPriceInputDefault(
  priceMinor: number,
  verified: boolean,
): string {
  return verified ? formatPriceInput(priceMinor) : "";
}

export function canSaveCatalogPrice(price: string): boolean {
  return price.trim().length > 0;
}
