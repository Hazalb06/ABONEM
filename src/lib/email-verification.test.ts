import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  canSignInWithoutVerifiedEmail,
  REQUIRE_EMAIL_VERIFICATION_TO_SIGN_IN,
  shouldShowVerifyEmailButton,
} from "@/lib/email-verification";
import { isVerifiedStudentEmail } from "@/lib/premium";

describe("e-posta doğrulama", () => {
  it("doğrulanmamış kullanıcı yine giriş yapabilir", () => {
    expect(REQUIRE_EMAIL_VERIFICATION_TO_SIGN_IN).toBe(false);
    expect(canSignInWithoutVerifiedEmail()).toBe(true);
  });

  it("doğrulanmamış hesapta doğrula düğmesi görünür", () => {
    expect(shouldShowVerifyEmailButton(false)).toBe(true);
    expect(shouldShowVerifyEmailButton(true)).toBe(false);
  });

  it("öğrenci indirimi doğrulanmış e-posta ister", () => {
    expect(isVerifiedStudentEmail("ogrenci@okul.edu.tr", false)).toBe(false);
    expect(isVerifiedStudentEmail("ogrenci@okul.edu.tr", true)).toBe(true);
  });

  it("Better Auth doğrulama e-postası gönderir, girişi kilitlemez", () => {
    const source = readFileSync(
      join(process.cwd(), "src/server/auth.ts"),
      "utf8",
    );
    expect(source).toContain("emailVerification:");
    expect(source).toContain("sendVerificationEmail:");
    expect(source).toContain("sendOnSignUp: true");
    expect(source).not.toMatch(/requireEmailVerification:\s*true/);
  });
});
