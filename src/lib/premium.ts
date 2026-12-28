import { addDays, addMonths, addYears } from "date-fns";

import { roundRatio } from "@/lib/calc";

export const PREMIUM_FEATURES = [
  "ai_suggestions",
  "ai_report",
  "export",
  "shared",
  "budget_alerts",
] as const;

export type PremiumFeature = (typeof PREMIUM_FEATURES)[number];

/** Herkese açık özellikler; Premium gerektirmez. */
export const FREE_FEATURES = ["export", "shared", "budget_alerts"] as const;

export type FreeFeature = (typeof FREE_FEATURES)[number];

export const PREMIUM_MONTHLY_MINOR = 4999;
export const PREMIUM_YEARLY_MINOR = 49999;
export const STUDENT_DISCOUNT_PERCENT = 50;
export const TRIAL_DAYS = 7;
/** Ücretsiz planda ayda bir yapay zekâ rapor yorumu. */
export const FREE_AI_REPORT_COMMENTS_PER_MONTH = 1;
export const IYZICO_SANDBOX_BASE_URL = "https://sandbox-api.iyzipay.com";

export type PlanKindValue = "FREE" | "PREMIUM";
export type PlanStatusValue = "ACTIVE" | "TRIALING" | "CANCELED" | "EXPIRED";
export type BillingIntervalValue = "MONTHLY" | "YEARLY";

export type PlanSnapshot = {
  plan: PlanKindValue;
  status: PlanStatusValue;
  currentPeriodEnd: Date | null;
  provider?: string | null;
};

export function isVerifiedStudentEmail(
  email: string,
  emailVerified: boolean,
): boolean {
  if (!emailVerified) {
    return false;
  }

  return email.trim().toLowerCase().endsWith(".edu.tr");
}

export function premiumListPriceMinor(interval: BillingIntervalValue): number {
  return interval === "YEARLY" ? PREMIUM_YEARLY_MINOR : PREMIUM_MONTHLY_MINOR;
}

export function premiumPriceMinor(
  interval: BillingIntervalValue,
  studentDiscount: boolean,
): number {
  const list = premiumListPriceMinor(interval);
  if (!studentDiscount) {
    return list;
  }

  return roundRatio(
    BigInt(list) * BigInt(STUDENT_DISCOUNT_PERCENT),
    BigInt(100),
  );
}

export function periodEndFor(
  interval: BillingIntervalValue,
  from: Date,
): Date {
  return interval === "YEARLY" ? addYears(from, 1) : addMonths(from, 1);
}

export function trialEndFrom(from: Date): Date {
  return addDays(from, TRIAL_DAYS);
}

export function isPremiumActive(
  snapshot: PlanSnapshot,
  now: Date = new Date(),
): boolean {
  if (snapshot.plan !== "PREMIUM") {
    return false;
  }

  if (snapshot.status !== "ACTIVE" && snapshot.status !== "TRIALING") {
    return false;
  }

  if (!snapshot.currentPeriodEnd) {
    return false;
  }

  return snapshot.currentPeriodEnd.getTime() > now.getTime();
}

export function isFreeFeature(feature: PremiumFeature): feature is FreeFeature {
  return (FREE_FEATURES as readonly string[]).includes(feature);
}

export function featureAllowed(
  snapshot: PlanSnapshot,
  feature: PremiumFeature,
  now: Date = new Date(),
): boolean {
  if (isFreeFeature(feature)) {
    return true;
  }

  return isPremiumActive(snapshot, now);
}

/** Ücretsiz planda abonelik sayısı sınırı yoktur. */
export function canAddCountedSubscription(input: {
  premiumActive: boolean;
  countedCount: number;
}): boolean {
  void input;
  return true;
}

export function canUseFreeAiReportComment(usedCount: number): boolean {
  return usedCount < FREE_AI_REPORT_COMMENTS_PER_MONTH;
}

/** iyzico ile ödenmiş ve süresi dolmamış Premium. Deneme ve demo buna girmez. */
export function isPaidPremiumActive(
  snapshot: PlanSnapshot,
  now: Date = new Date(),
): boolean {
  return (
    isPremiumActive(snapshot, now) &&
    snapshot.status === "ACTIVE" &&
    snapshot.provider === "iyzico"
  );
}

export function canStartPaidCheckout(
  snapshot: PlanSnapshot,
  now: Date = new Date(),
): boolean {
  return !isPaidPremiumActive(snapshot, now);
}

/**
 * Deneme sürerken satın alınırsa ücretli süre deneme bitişinden başlar;
 * kalan deneme günleri yanmaz.
 */
export function billingStartForPurchase(
  snapshot: PlanSnapshot,
  now: Date = new Date(),
): Date {
  if (
    snapshot.status === "TRIALING" &&
    isPremiumActive(snapshot, now) &&
    snapshot.currentPeriodEnd
  ) {
    return snapshot.currentPeriodEnd;
  }

  return now;
}

export function paidPeriodEndAfterPurchase(
  interval: BillingIntervalValue,
  snapshot: PlanSnapshot,
  now: Date = new Date(),
): Date {
  return periodEndFor(interval, billingStartForPurchase(snapshot, now));
}

/** Boşsa sandbox; başka adres yazılırsa ödeme kapalı kalır. */
export function resolveIyzicoBaseUrl(
  raw: string | undefined,
): string | null {
  const value = (raw?.trim() || IYZICO_SANDBOX_BASE_URL).replace(/\/$/, "");
  return value === IYZICO_SANDBOX_BASE_URL ? value : null;
}

export function shouldExpirePlan(
  snapshot: PlanSnapshot,
  now: Date = new Date(),
): boolean {
  if (snapshot.plan !== "PREMIUM") {
    return false;
  }

  if (!snapshot.currentPeriodEnd) {
    return true;
  }

  return snapshot.currentPeriodEnd.getTime() <= now.getTime();
}

/** iyzico tutarı kuruştan "49.99" biçimine çevrilir; float hesap yok. */
export function minorToIyzicoAmount(amountMinor: number): string {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }

  const whole = Math.trunc(amountMinor / 100);
  const fraction = amountMinor % 100;
  return `${whole}.${String(fraction).padStart(2, "0")}`;
}

export function iyzicoAmountToMinor(value: unknown): number | null {
  const text = String(value ?? "").trim().replace(",", ".");
  const match = text.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) {
    return null;
  }

  const whole = Number(match[1]);
  const fraction = (match[2] ?? "").padEnd(2, "0");
  if (!Number.isInteger(whole)) {
    return null;
  }

  return whole * 100 + Number(fraction);
}

export function isAllowedPaymentPageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      return false;
    }

    return (
      parsed.hostname === "sandbox-api.iyzipay.com" ||
      parsed.hostname === "api.iyzipay.com" ||
      parsed.hostname.endsWith(".iyzipay.com")
    );
  } catch {
    return false;
  }
}
