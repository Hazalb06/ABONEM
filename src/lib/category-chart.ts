export const CATEGORY_SLUGS = [
  "video",
  "muzik",
  "yapay-zeka",
  "bulut",
  "oyun",
  "yazilim",
  "egitim",
  "haber",
  "alisveris",
  "guzellik",
  "spor",
  "yemek",
  "iletisim",
  "sosyal",
  "ulasim",
  "diger",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const CATEGORY_NAMES: Record<CategorySlug, string> = {
  video: "Video",
  muzik: "Müzik",
  "yapay-zeka": "Yapay Zekâ",
  bulut: "Bulut",
  oyun: "Oyun",
  yazilim: "Yazılım",
  egitim: "Eğitim",
  haber: "Haber",
  alisveris: "Alışveriş",
  guzellik: "Güzellik ve Bakım",
  spor: "Spor ve Sağlık",
  yemek: "Yemek ve Market",
  iletisim: "İnternet ve Telefon",
  sosyal: "Sosyal ve İletişim",
  ulasim: "Ulaşım ve Seyahat",
  diger: "Diğer",
};

export const CATEGORY_SWATCH_CLASS: Record<CategorySlug, string> = {
  video: "bg-category-video",
  muzik: "bg-category-muzik",
  "yapay-zeka": "bg-category-yapay-zeka",
  bulut: "bg-category-bulut",
  oyun: "bg-category-oyun",
  yazilim: "bg-category-yazilim",
  egitim: "bg-category-egitim",
  haber: "bg-category-haber",
  alisveris: "bg-category-alisveris",
  guzellik: "bg-category-guzellik",
  spor: "bg-category-spor",
  yemek: "bg-category-yemek",
  iletisim: "bg-category-iletisim",
  sosyal: "bg-category-sosyal",
  ulasim: "bg-category-ulasim",
  diger: "bg-category-diger",
};

export const CATEGORY_CHART_FILL: Record<CategorySlug, string> = {
  video: "var(--category-video)",
  muzik: "var(--category-muzik)",
  "yapay-zeka": "var(--category-yapay-zeka)",
  bulut: "var(--category-bulut)",
  oyun: "var(--category-oyun)",
  yazilim: "var(--category-yazilim)",
  egitim: "var(--category-egitim)",
  haber: "var(--category-haber)",
  alisveris: "var(--category-alisveris)",
  guzellik: "var(--category-guzellik)",
  spor: "var(--category-spor)",
  yemek: "var(--category-yemek)",
  iletisim: "var(--category-iletisim)",
  sosyal: "var(--category-sosyal)",
  ulasim: "var(--category-ulasim)",
  diger: "var(--category-diger)",
};

export function categorySlugOf(value: string | undefined): CategorySlug {
  if (value && (CATEGORY_SLUGS as readonly string[]).includes(value)) {
    return value as CategorySlug;
  }
  return "diger";
}

export function categoryNameOf(
  slug: string,
  fallback?: string,
): string {
  const known = categorySlugOf(slug);
  if (known !== "diger" || slug === "diger") {
    return CATEGORY_NAMES[known];
  }
  return fallback?.trim() || CATEGORY_NAMES.diger;
}
