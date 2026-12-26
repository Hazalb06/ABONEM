import { LOCALE_TAGS, type Locale } from "@/lib/i18n/config";

const FORMULA_PREFIX = /^(?:[\s\p{Cf}]*[=+\-@＝＋－＠]|[\t\r])/u;

export const CSV_BOM = "\uFEFF";

/** Excel formül enjeksiyonu: = + - @ ile başlayan hücre kaçışlanır. */
export function escapeCsvCell(value: string, delimiter = ","): string {
  const guarded = FORMULA_PREFIX.test(value) ? `'${value}` : value;
  if (/["\n\r]/.test(guarded) || guarded.includes(delimiter)) {
    return `"${guarded.replace(/"/g, '""')}"`;
  }
  return guarded;
}

function usesDecimalComma(locale: Locale): boolean {
  return new Intl.NumberFormat(LOCALE_TAGS[locale]).format(1.5).includes(",");
}

/** Ondalıkta virgül kullanan dillerde Excel ayırıcı olarak ; bekler. */
export function csvDelimiter(locale: Locale): "," | ";" {
  return usesDecimalComma(locale) ? ";" : ",";
}

/** 38999 kuruş → "389,99". */
export function csvAmount(amountMinor: number, locale: Locale): string {
  if (!Number.isInteger(amountMinor)) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }
  const text = (amountMinor / 100).toFixed(2);
  return usesDecimalComma(locale) ? text.replace(".", ",") : text;
}

export function toCsv(
  headers: string[],
  rows: string[][],
  delimiter: "," | ";" = ",",
): string {
  const line = (cells: string[]) =>
    cells.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter);
  const lines = [line(headers), ...rows.map(line)];
  return `${CSV_BOM}${lines.join("\r\n")}\r\n`;
}
