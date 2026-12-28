import "server-only";

import { cookies } from "next/headers";

import { INVITE_COOKIE, normalizeInviteCode } from "@/lib/invite";
import {
  attachInviteFromCode,
  grantInviteRewardIfEligible,
} from "@/server/invite";

/** Çerezdeki daveti bağlar; e-posta doğrulandıysa ödülü dener. */
export async function syncInviteForUser(user: {
  id: string;
  emailVerified: boolean;
}): Promise<void> {
  const store = await cookies();
  const code = normalizeInviteCode(store.get(INVITE_COOKIE)?.value);
  if (code) {
    await attachInviteFromCode({ inviteeId: user.id, code });
  }
  if (user.emailVerified) {
    await grantInviteRewardIfEligible(user.id);
  }
}
