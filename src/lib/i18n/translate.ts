import { DEFAULT_LOCALE, LOCALE_TAGS, type Locale } from "@/lib/i18n/config";

export type Messages = Record<string, string>;
export type MessageValues = Record<string, string | number>;

/** Anahtar, metnin Türkçesidir; çeviri yoksa Türkçe görünür. */
export type Translator = {
  (text: string, values?: MessageValues): string;
  locale: Locale;
};

export function createTranslator(
  locale: Locale,
  messages: Messages,
): Translator {
  const translate = (text: string, values?: MessageValues): string => {
    const template = Object.hasOwn(messages, text)
      ? (messages[text] ?? text)
      : text;
    if (!values) {
      return template;
    }
    return template.replace(/\{(\w+)\}/g, (match, key: string) =>
      Object.hasOwn(values, key) ? String(values[key]) : match,
    );
  };
  return Object.assign(translate, { locale });
}

export const turkish: Translator = createTranslator(DEFAULT_LOCALE, {});

const YEARLY_SUFFIX = " yıllık";

/** "Aile yıllık" gibi plan adlarını parçalarıyla çevirir. */
export function planLabel(t: Translator, name: string): string {
  if (t.locale !== DEFAULT_LOCALE && name.endsWith(YEARLY_SUFFIX)) {
    return `${t(name.slice(0, -YEARLY_SUFFIX.length))} · ${t("Yıllık")}`;
  }
  return t(name);
}

export function monthName(locale: Locale, monthIndex: number): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2024, monthIndex, 1)));
}

export function monthYear(
  locale: Locale,
  year: number,
  monthIndex: number,
  month: "long" | "short" = "long",
): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    month,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex, 1)));
}

/** Pazartesiden başlayan kısa gün adları. */
export function weekdayNames(locale: Locale): string[] {
  const format = new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    weekday: "short",
    timeZone: "UTC",
  });
  // 1 Ocak 2024 pazartesidir.
  return Array.from({ length: 7 }, (_, index) =>
    format.format(new Date(Date.UTC(2024, 0, 1 + index))),
  );
}
