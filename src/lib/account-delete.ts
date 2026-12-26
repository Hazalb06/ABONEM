/** Better Auth varsayılanı: oturum 1 gün sonra taze sayılmaz. */
export const ACCOUNT_DELETE_FRESH_AGE_MS = 86_400_000;

export type AccountDeleteGate =
  | { ok: true }
  | { ok: false; reason: "password" | "reauth" };

export function isAccountDeleteSessionFresh(
  createdAt: Date,
  now: Date = new Date(),
): boolean {
  return now.getTime() - createdAt.getTime() < ACCOUNT_DELETE_FRESH_AGE_MS;
}

/**
 * Şifreli hesapta şifre, Google hesabında taze oturum gerekir.
 * Kapı açılmadan hiçbir kullanıcı verisi silinmez.
 */
export function accountDeleteGate(input: {
  hasPassword: boolean;
  password: string;
  sessionCreatedAt: Date;
  now?: Date;
}): AccountDeleteGate {
  if (input.hasPassword) {
    if (!input.password) {
      return { ok: false, reason: "password" };
    }
    return { ok: true };
  }

  if (!isAccountDeleteSessionFresh(input.sessionCreatedAt, input.now)) {
    return { ok: false, reason: "reauth" };
  }

  return { ok: true };
}

/** Hesap silinmeden uygulama verisi silinmez. */
export function canDeleteAccountData(accountDeleted: boolean): boolean {
  return accountDeleted;
}
