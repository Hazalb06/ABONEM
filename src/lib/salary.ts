import { roundRatio } from "@/lib/calc";

/** Aylık maaş 160 saate bölünür. */
export const MONTHLY_WORK_HOURS = 160;

export function salaryIsUsable(
  salaryMinor: number | null | undefined,
): salaryMinor is number {
  return (
    typeof salaryMinor === "number" &&
    Number.isInteger(salaryMinor) &&
    salaryMinor > 0
  );
}

/**
 * Aylık maliyetin kaç saatlik emeğe denk geldiği, onda bir saat.
 * Maaş boş veya 0 ise hesap yapılmaz.
 */
export function laborHoursTenths(
  monthlyCostMinor: number | null | undefined,
  salaryMinor: number | null | undefined,
): number | null {
  if (
    !salaryIsUsable(salaryMinor) ||
    monthlyCostMinor === null ||
    monthlyCostMinor === undefined ||
    !Number.isInteger(monthlyCostMinor) ||
    monthlyCostMinor <= 0
  ) {
    return null;
  }

  return roundRatio(
    BigInt(monthlyCostMinor) * BigInt(MONTHLY_WORK_HOURS) * BigInt(10),
    BigInt(salaryMinor),
  );
}

export function formatLaborHours(
  tenths: number,
  locale = "tr-TR",
): string {
  const hours = tenths / 10;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: tenths % 10 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(hours);
}
