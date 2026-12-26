import { LOCALE_TAGS, type Locale } from "@/lib/i18n/config";

const currencyFraction = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
} as const;

/** Yen ve wonun kuruşu yoktur. */
const NO_FRACTION = ["JPY", "KRW"];

const numberFormat = new Intl.NumberFormat("tr-TR", currencyFraction);

function assertMinorAmount(amountMinor: number): void {
  if (!Number.isInteger(amountMinor)) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }
}

export function formatMoney(
  amountMinor: number,
  currency: string,
  locale: Locale = "tr",
): string {
  assertMinorAmount(amountMinor);
  const amount = amountMinor / 100;

  if (currency === "TRY" && locale === "tr") {
    return `${numberFormat.format(amount)} ₺`;
  }

  return new Intl.NumberFormat(LOCALE_TAGS[locale], {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    ...currencyFraction,
    ...(NO_FRACTION.includes(currency)
      ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
      : {}),
  }).format(amount);
}

export function formatFxMoney(
  amountMinor: number,
  currency: string,
  baseMinor: number | null,
  locale: Locale = "tr",
  base: string = "TRY",
): string {
  const original = formatMoney(amountMinor, currency, locale);
  if (currency === base || baseMinor === null) {
    return original;
  }

  return `${original} ≈ ${formatMoney(baseMinor, base, locale)}`;
}

function datePart(date: Date, type: Intl.DateTimeFormatPartTypes): string {
  const part = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .formatToParts(date)
    .find((item) => item.type === type)?.value;

  if (!part) {
    throw new Error("Tarih biçimlenemedi.");
  }

  return part;
}

export function formatDayMonth(date: Date, locale: Locale = "tr"): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatDate(date: Date, locale: Locale = "tr"): string {
  if (locale !== "tr") {
    return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
      timeZone: "Europe/Istanbul",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  }

  return `${datePart(date, "day")}.${datePart(date, "month")}.${datePart(date, "year")}`;
}

function istanbulDayIndex(date: Date): number {
  const year = Number(datePart(date, "year"));
  const month = Number(datePart(date, "month"));
  const day = Number(datePart(date, "day"));
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function formatRelative(
  date: Date,
  now: Date = new Date(),
  locale: Locale = "tr",
): string {
  const diff = istanbulDayIndex(date) - istanbulDayIndex(now);

  if (locale !== "tr") {
    return new Intl.RelativeTimeFormat(LOCALE_TAGS[locale], {
      numeric: "auto",
    }).format(diff, "day");
  }

  if (diff === 0) {
    return "bugün";
  }
  if (diff === 1) {
    return "yarın";
  }
  if (diff === -1) {
    return "dün";
  }
  if (diff > 1) {
    return `${diff} gün sonra`;
  }

  return `${Math.abs(diff)} gün önce`;
}
