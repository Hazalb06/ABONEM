import { addMonths, addYears } from "date-fns";
import { z } from "zod";

import { emailSchema } from "@/lib/auth-rules";
import {
  isPaidPremiumActive,
  isPremiumActive,
  type PlanSnapshot,
} from "@/lib/premium";

export const GIFT_PROVIDER = "gift";
export const GIFT_KIND_GIFT = "GIFT";
export const GIFT_KIND_EXTEND_PAID = "EXTEND_PAID";

export const GIFT_DURATIONS = ["MONTH_1", "MONTH_3", "YEAR_1"] as const;
export type GiftDuration = (typeof GIFT_DURATIONS)[number];

export const GIFT_DURATION_LABELS: Record<GiftDuration, string> = {
  MONTH_1: "1 ay",
  MONTH_3: "3 ay",
  YEAR_1: "1 yıl",
};

export const giftEmailSchema = emailSchema;

export const giftGrantSchema = z.object({
  email: giftEmailSchema,
  duration: z.enum(GIFT_DURATIONS),
});

export const giftRevokeSchema = z.object({
  email: giftEmailSchema,
});

export const giftLookupSchema = z.object({
  email: giftEmailSchema,
});

export type GiftPlanState = PlanSnapshot & {
  providerRef?: string | null;
  interval?: "MONTHLY" | "YEARLY" | null;
  cancelAtPeriodEnd?: boolean;
};

export type GiftPlanUpdate = {
  plan: "PREMIUM";
  status: "ACTIVE";
  currentPeriodEnd: Date;
  provider: string | null;
  providerRef: string | null;
  interval: "MONTHLY" | "YEARLY" | null;
  cancelAtPeriodEnd: boolean;
};

export type GiftRevokeUpdate = {
  plan: "FREE";
  status: "EXPIRED";
  currentPeriodEnd: null;
  cancelAtPeriodEnd: false;
};

export function giftPeriodEnd(duration: GiftDuration, from: Date): Date {
  if (duration === "YEAR_1") {
    return addYears(from, 1);
  }
  if (duration === "MONTH_3") {
    return addMonths(from, 3);
  }
  return addMonths(from, 1);
}

export function giftGrantKind(
  snapshot: GiftPlanState,
  now: Date = new Date(),
): typeof GIFT_KIND_GIFT | typeof GIFT_KIND_EXTEND_PAID {
  return isPaidPremiumActive(snapshot, now)
    ? GIFT_KIND_EXTEND_PAID
    : GIFT_KIND_GIFT;
}

/** Hediye Premium geri alınabilir; ödemeli iyzico Premium geri alınamaz. */
export function canRevokeAdminGift(
  snapshot: GiftPlanState,
  now: Date = new Date(),
): boolean {
  return (
    snapshot.provider === GIFT_PROVIDER && isPremiumActive(snapshot, now)
  );
}

/**
 * Yönetici Premium verir.
 * Ödemeli Premium'da yalnızca süre uzar; provider ve ödeme bilgisi durur.
 */
export function planAfterAdminGift(
  snapshot: GiftPlanState,
  duration: GiftDuration,
  now: Date = new Date(),
): GiftPlanUpdate {
  if (isPaidPremiumActive(snapshot, now) && snapshot.currentPeriodEnd) {
    return {
      plan: "PREMIUM",
      status: "ACTIVE",
      currentPeriodEnd: giftPeriodEnd(duration, snapshot.currentPeriodEnd),
      provider: snapshot.provider ?? "iyzico",
      providerRef: snapshot.providerRef ?? null,
      interval: snapshot.interval ?? null,
      cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd ?? false,
    };
  }

  const from =
    isPremiumActive(snapshot, now) && snapshot.currentPeriodEnd
      ? snapshot.currentPeriodEnd
      : now;

  return {
    plan: "PREMIUM",
    status: "ACTIVE",
    currentPeriodEnd: giftPeriodEnd(duration, from),
    provider: GIFT_PROVIDER,
    providerRef:
      snapshot.provider === GIFT_PROVIDER
        ? (snapshot.providerRef ?? null)
        : null,
    interval: null,
    cancelAtPeriodEnd: false,
  };
}

export function planAfterAdminGiftRevoke(): GiftRevokeUpdate {
  return {
    plan: "FREE",
    status: "EXPIRED",
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
  };
}

/** Kullanıcı kendi rolünü veya planını değiştiremez. */
export function isSelfPrivilegeField(field: string): boolean {
  return field === "role" || field === "plan" || field === "status";
}
