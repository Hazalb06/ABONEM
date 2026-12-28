import { createHmac } from "node:crypto";

import { normalizeEmail } from "@/lib/auth-rules";

/** Davet ödülü için e-postanın geri çevrilemez özeti. Düz e-posta saklanmaz. */
export function hashInviteEmail(email: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(normalizeEmail(email))
    .digest("hex");
}
