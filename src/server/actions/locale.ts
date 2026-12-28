"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { isLocale, LOCALE_COOKIE } from "@/lib/i18n/config";
import { appUsesHttps } from "@/lib/security-headers";
import { saveUserLocale } from "@/server/i18n";
import { getSession } from "@/server/session";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setLocale(value: unknown): Promise<void> {
  if (!isLocale(value)) {
    return;
  }

  (await cookies()).set(LOCALE_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: appUsesHttps(),
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });

  const session = await getSession();
  if (session) {
    await saveUserLocale(session.user.id, value);
  }

  revalidatePath("/analiz/oneriler");
}
