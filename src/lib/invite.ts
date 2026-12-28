import { addMonths } from "date-fns";

import { normalizeEmail } from "@/lib/auth-rules";
import {
  isPaidPremiumActive,
  isPremiumActive,
  type PlanSnapshot,
} from "@/lib/premium";

export const INVITE_COOKIE = "abonem-davet";
export const INVITE_CODE_PATTERN = /^[A-Z0-9]{8,12}$/;
export const INVITE_REWARD_MONTHS = 1;
export const INVITE_PROVIDER = "invite";
export const INVITE_ATTACH_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** Davet yalnızca son 24 saatte açılmış hesaba bağlanır. */
export function isNewInviteAccount(
  createdAt: Date,
  now: Date = new Date(),
): boolean {
  return now.getTime() - createdAt.getTime() <= INVITE_ATTACH_MAX_AGE_MS;
}

export type InvitePlanState = PlanSnapshot & {
  providerRef?: string | null;
  interval?: "MONTHLY" | "YEARLY" | null;
  cancelAtPeriodEnd?: boolean;
};

export type InvitePlanUpdate = {
  plan: "PREMIUM";
  status: "ACTIVE" | "TRIALING";
  currentPeriodEnd: Date;
  provider: string | null;
  providerRef: string | null;
  interval: "MONTHLY" | "YEARLY" | null;
  cancelAtPeriodEnd: boolean;
};

export function normalizeInviteCode(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const code = value.trim().toUpperCase();
  return INVITE_CODE_PATTERN.test(code) ? code : null;
}

export function readInviteCodeFromCookieHeader(
  cookieHeader: string | null | undefined,
): string | null {
  if (!cookieHeader) {
    return null;
  }
  for (const part of cookieHeader.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === INVITE_COOKIE) {
      return normalizeInviteCode(decodeURIComponent(rest.join("=")));
    }
  }
  return null;
}

export function canAttachInvite(input: {
  inviterId: string;
  inviteeId: string;
  inviterEmail: string;
  inviteeEmail: string;
  inviteeAlreadyInvited: boolean;
  inviteeCreatedAt: Date;
  now?: Date;
}):
  | { ok: true }
  | { ok: false; reason: "self" | "taken" | "same-email" | "too-old" } {
  if (input.inviteeAlreadyInvited) {
    return { ok: false, reason: "taken" };
  }
  if (!isNewInviteAccount(input.inviteeCreatedAt, input.now ?? new Date())) {
    return { ok: false, reason: "too-old" };
  }
  if (input.inviterId === input.inviteeId) {
    return { ok: false, reason: "self" };
  }
  if (normalizeEmail(input.inviterEmail) === normalizeEmail(input.inviteeEmail)) {
    return { ok: false, reason: "same-email" };
  }
  return { ok: true };
}

/** Ödül yalnızca davet edilen e-postasını doğrulayınca ve bir kez verilir. */
export function canGrantInviteReward(input: {
  inviteeVerified: boolean;
  alreadyRewarded: boolean;
  emailAlreadyRewarded: boolean;
  inviterId: string;
  inviteeId: string;
}): boolean {
  if (
    !input.inviteeVerified ||
    input.alreadyRewarded ||
    input.emailAlreadyRewarded
  ) {
    return false;
  }
  return input.inviterId !== input.inviteeId;
}

/**
 * Davet ödülü bir ay Premium ekler.
 * Ödemeli Premium'da yalnızca bitiş uzar; provider ve ödeme referansı durur.
 */
export function planAfterInviteReward(
  snapshot: InvitePlanState,
  now: Date = new Date(),
): InvitePlanUpdate {
  if (isPaidPremiumActive(snapshot, now) && snapshot.currentPeriodEnd) {
    return {
      plan: "PREMIUM",
      status: "ACTIVE",
      currentPeriodEnd: addMonths(snapshot.currentPeriodEnd, INVITE_REWARD_MONTHS),
      provider: snapshot.provider ?? "iyzico",
      providerRef: snapshot.providerRef ?? null,
      interval: snapshot.interval ?? null,
      cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd ?? false,
    };
  }

  if (isPremiumActive(snapshot, now) && snapshot.currentPeriodEnd) {
    return {
      plan: "PREMIUM",
      status: snapshot.status === "TRIALING" ? "TRIALING" : "ACTIVE",
      currentPeriodEnd: addMonths(snapshot.currentPeriodEnd, INVITE_REWARD_MONTHS),
      provider: snapshot.provider ?? INVITE_PROVIDER,
      providerRef: snapshot.providerRef ?? null,
      interval: snapshot.interval ?? null,
      cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd ?? false,
    };
  }

  return {
    plan: "PREMIUM",
    status: "ACTIVE",
    currentPeriodEnd: addMonths(now, INVITE_REWARD_MONTHS),
    provider: INVITE_PROVIDER,
    providerRef: snapshot.providerRef ?? null,
    interval: snapshot.interval ?? null,
    cancelAtPeriodEnd: false,
  };
}
