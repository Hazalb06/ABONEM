/** Doğrulanmamış kullanıcı da giriş yapabilir; öğrenci indirimi doğrulama ister. */
export const REQUIRE_EMAIL_VERIFICATION_TO_SIGN_IN = false;

export function canSignInWithoutVerifiedEmail(): boolean {
  return !REQUIRE_EMAIL_VERIFICATION_TO_SIGN_IN;
}

export function shouldShowVerifyEmailButton(emailVerified: boolean): boolean {
  return !emailVerified;
}
