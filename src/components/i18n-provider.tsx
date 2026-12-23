"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";
import {
  createTranslator,
  turkish,
  type Messages,
  type Translator,
} from "@/lib/i18n/translate";

const TranslatorContext = createContext<Translator>(turkish);

export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: ReactNode;
}) {
  const translator = useMemo(
    () => createTranslator(locale, messages),
    [locale, messages],
  );
  return <TranslatorContext value={translator}>{children}</TranslatorContext>;
}

export function useT(): Translator {
  return useContext(TranslatorContext);
}
