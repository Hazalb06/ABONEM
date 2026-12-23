"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { CurrencyCode } from "@/lib/calc";

type BaseCurrency = {
  currency: CurrencyCode;
  /** 1 birimin TL karşılığı; kur yoksa null. */
  tryRate: string | null;
};

const BaseCurrencyContext = createContext<BaseCurrency>({
  currency: "TRY",
  tryRate: "1",
});

export function BaseCurrencyProvider({
  currency,
  tryRate,
  children,
}: BaseCurrency & { children: ReactNode }) {
  const value = useMemo(() => ({ currency, tryRate }), [currency, tryRate]);
  return <BaseCurrencyContext value={value}>{children}</BaseCurrencyContext>;
}

/** Toplamların gösterildiği, profilde seçilen para birimi. */
export function useBaseCurrency(): BaseCurrency {
  return useContext(BaseCurrencyContext);
}
