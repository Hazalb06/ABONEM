import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { auth } from "@/server/auth";
import { getOwnedSubscription } from "@/server/queries/subscription";

const protectedPrefixes = [
  "/panel",
  "/abonelikler",
  "/analiz",
  "/kar-zarar",
  "/takvim",
  "/profil",
  "/premium",
  "/rapor",
  "/karsilama",
  "/yonetim",
];

function isProtectedPath(pathname: string): boolean {
  return protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function subscriptionDetailId(pathname: string): string | null {
  const match = pathname.match(/^\/abonelikler\/([^/]+)$/);
  const id = match?.[1];
  if (!id || id === "ekle") {
    return null;
  }

  return id;
}

function redirectToLogin(
  request: NextRequest,
  pathname: string,
  search: string,
) {
  const loginUrl = new URL("/giris", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return redirectToLogin(request, pathname, search);
  }

  const subscriptionId = subscriptionDetailId(pathname);
  if (!subscriptionId) {
    return NextResponse.next();
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  });
  if (!session) {
    return redirectToLogin(request, pathname, search);
  }

  const subscription = await getOwnedSubscription(
    session.user.id,
    subscriptionId,
  );
  if (!subscription) {
    return NextResponse.rewrite(new URL("/sayfa-yok", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/panel/:path*",
    "/abonelikler/:path*",
    "/analiz/:path*",
    "/kar-zarar",
    "/kar-zarar/:path*",
    "/takvim/:path*",
    "/profil/:path*",
    "/premium",
    "/premium/:path*",
    "/rapor",
    "/rapor/:path*",
    "/karsilama",
    "/yonetim",
    "/yonetim/:path*",
  ],
};
