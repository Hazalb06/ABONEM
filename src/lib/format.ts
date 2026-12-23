const currencyFraction = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
} as const;

const numberFormat = new Intl.NumberFormat("tr-TR", currencyFraction);

function assertMinorAmount(amountMinor: number): void {
  if (!Number.isInteger(amountMinor)) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }
}

export function formatMoney(amountMinor: number, currency: string): string {
  assertMinorAmount(amountMinor);
  const amount = amountMinor / 100;

  if (currency === "TRY") {
    return `${numberFormat.format(amount)} ₺`;
  }

  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    ...currencyFraction,
  }).format(amount);
}

export function formatFxMoney(
  amountMinor: number,
  currency: string,
  tryMinor: number | null,
): string {
  const original = formatMoney(amountMinor, currency);
  if (currency === "TRY" || tryMinor === null) {
    return original;
  }

  return `${original} ≈ ${formatMoney(tryMinor, "TRY")}`;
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

export function formatDate(date: Date): string {
  return `${datePart(date, "day")}.${datePart(date, "month")}.${datePart(date, "year")}`;
}

function istanbulDayIndex(date: Date): number {
  const year = Number(datePart(date, "year"));
  const month = Number(datePart(date, "month"));
  const day = Number(datePart(date, "day"));
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function formatRelative(date: Date, now: Date = new Date()): string {
  const diff = istanbulDayIndex(date) - istanbulDayIndex(now);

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
