export const LOCALES = [
  "tr",
  "en",
  "de",
  "fr",
  "ru",
  "it",
  "es",
  "ja",
  "ko",
  "pt",
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "tr";
export const LOCALE_COOKIE = "abonem-dil";

export const LOCALE_NAMES: Record<Locale, string> = {
  tr: "Türkçe",
  en: "English",
  de: "Deutsch",
  fr: "Français",
  ru: "Русский",
  it: "Italiano",
  es: "Español",
  ja: "日本語",
  ko: "한국어",
  pt: "Português",
};

/** Tarih ve para yazımı için bölge kodu. */
export const LOCALE_TAGS: Record<Locale, string> = {
  tr: "tr-TR",
  en: "en-GB",
  de: "de-DE",
  fr: "fr-FR",
  ru: "ru-RU",
  it: "it-IT",
  es: "es-ES",
  ja: "ja-JP",
  ko: "ko-KR",
  pt: "pt-PT",
};

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value);
}

/** Tarayıcının dil listesinden desteklenen ilk dili seçer. */
export function matchLocale(acceptLanguage: string | null | undefined): Locale {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", quality] = part.trim().split(";q=");
      return {
        code: tag.slice(0, 2).toLowerCase(),
        quality: quality === undefined ? 1 : Number(quality) || 0,
      };
    })
    .sort((left, right) => right.quality - left.quality);

  for (const { code } of wanted) {
    if (isLocale(code)) {
      return code;
    }
  }
  return DEFAULT_LOCALE;
}
