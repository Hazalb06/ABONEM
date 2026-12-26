import { describe, expect, it } from "vitest";

import {
  ACCOUNT_DELETE_FRESH_AGE_MS,
  accountDeleteGate,
  canDeleteAccountData,
  isAccountDeleteSessionFresh,
} from "@/lib/account-delete";

const now = new Date("2026-12-24T12:00:00.000Z");

describe("hesap silme kapısı", () => {
  it("şifreli hesapta şifre yoksa silmeye izin vermez", () => {
    expect(
      accountDeleteGate({
        hasPassword: true,
        password: "",
        sessionCreatedAt: now,
        now,
      }),
    ).toEqual({ ok: false, reason: "password" });
  });

  it("şifreli hesapta şifre varsa eski oturumda da devam eder", () => {
    const stale = new Date(now.getTime() - ACCOUNT_DELETE_FRESH_AGE_MS - 1);
    expect(
      accountDeleteGate({
        hasPassword: true,
        password: "Guclu1ab",
        sessionCreatedAt: stale,
        now,
      }),
    ).toEqual({ ok: true });
  });

  it("Google hesabında 1 günden eski oturumda yeniden giriş ister", () => {
    const stale = new Date(now.getTime() - ACCOUNT_DELETE_FRESH_AGE_MS);
    expect(isAccountDeleteSessionFresh(stale, now)).toBe(false);
    expect(
      accountDeleteGate({
        hasPassword: false,
        password: "",
        sessionCreatedAt: stale,
        now,
      }),
    ).toEqual({ ok: false, reason: "reauth" });
  });

  it("Google hesabında taze oturumda silmeye izin verir", () => {
    const fresh = new Date(now.getTime() - ACCOUNT_DELETE_FRESH_AGE_MS + 1);
    expect(
      accountDeleteGate({
        hasPassword: false,
        password: "",
        sessionCreatedAt: fresh,
        now,
      }),
    ).toEqual({ ok: true });
  });

  it("hesap silinmeden veri silinmesine izin vermez", () => {
    expect(canDeleteAccountData(false)).toBe(false);
    expect(canDeleteAccountData(true)).toBe(true);
  });
});
