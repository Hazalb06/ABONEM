import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";

import {
  isLocale,
  LOCALE_COOKIE,
  matchLocale,
  type Locale,
} from "@/lib/i18n/config";
import {
  createTranslator,
  type Messages,
  type Translator,
} from "@/lib/i18n/translate";
import { prisma } from "@/server/db";

const LOADERS: Record<Locale, () => Promise<Messages>> = {
  tr: async () => ({}),
  en: async () => (await import("@/messages/en.json")).default,
  de: async () => (await import("@/messages/de.json")).default,
  fr: async () => (await import("@/messages/fr.json")).default,
  ru: async () => (await import("@/messages/ru.json")).default,
  it: async () => (await import("@/messages/it.json")).default,
  es: async () => (await import("@/messages/es.json")).default,
  ja: async () => (await import("@/messages/ja.json")).default,
  ko: async () => (await import("@/messages/ko.json")).default,
  pt: async () => (await import("@/messages/pt.json")).default,
};

export function loadMessages(locale: Locale): Promise<Messages> {
  return LOADERS[locale]();
}

/** Seçilen dil çerezde durur; seçim yoksa tarayıcının dili kullanılır. */
export const getLocale = cache(async (): Promise<Locale> => {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) {
    return chosen;
  }
  return matchLocale((await headers()).get("accept-language"));
});

export async function getTranslator(locale: Locale): Promise<Translator> {
  return createTranslator(locale, await loadMessages(locale));
}

export const getT = cache(async (): Promise<Translator> =>
  getTranslator(await getLocale()),
);

/** Bildirim ve e-postalar tarayıcı olmadan gider; dil hesapta da durur. */
export async function saveUserLocale(
  userId: string,
  locale: Locale,
): Promise<void> {
  await prisma.$executeRaw`UPDATE "UserSettings" SET "locale" = ${locale} WHERE "userId" = ${userId}`;
}

export async function getUserLocales(): Promise<Map<string, Locale>> {
  const rows = await prisma.$queryRaw<
    { userId: string; locale: string }[]
  >`SELECT "userId", "locale" FROM "UserSettings"`;
  const locales = new Map<string, Locale>();
  for (const row of rows) {
    if (isLocale(row.locale)) {
      locales.set(row.userId, row.locale);
    }
  }
  return locales;
}
