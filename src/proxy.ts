import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { INVITE_COOKIE, normalizeInviteCode } from "@/lib/invite";
import { buildContentSecurityPolicy, appUsesHttps } from "@/lib/security-headers";
import { auth } from "@/server/auth";
import { getOwnedSubscription } from "@/server/queries/subscription";

const protectedPrefixes = [
  "/panel",
  "/abonelikler",
  "/kartlar",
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

function applyPageSecurity(
  request: NextRequest,
  response: NextResponse,
  nonce: string,
  csp: string,
): NextResponse {
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("x-nonce", nonce);
  return response;
}

function rememberInviteCode(
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  if (request.nextUrl.pathname !== "/kayit") {
    return response;
  }
  const code = normalizeInviteCode(request.nextUrl.searchParams.get("davet"));
  if (!code) {
    return response;
  }
  response.cookies.set(INVITE_COOKIE, code, {
    httpOnly: true,
    sameSite: "lax",
    secure: appUsesHttps(),
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}

function nextWithCsp(request: NextRequest, nonce: string, csp: string) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  return applyPageSecurity(request, response, nonce, csp);
}

function redirectToLogin(
  request: NextRequest,
  pathname: string,
  search: string,
  nonce: string,
  csp: string,
) {
  const loginUrl = new URL("/giris", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  const response = NextResponse.redirect(loginUrl);
  return applyPageSecurity(request, response, nonce, csp);
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildContentSecurityPolicy(
    nonce,
    process.env.NODE_ENV === "development",
  );
  const { pathname, search } = request.nextUrl;

  if (!isProtectedPath(pathname)) {
    return rememberInviteCode(request, nextWithCsp(request, nonce, csp));
  }

  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return redirectToLogin(request, pathname, search, nonce, csp);
  }

  const subscriptionId = subscriptionDetailId(pathname);
  if (!subscriptionId) {
    return nextWithCsp(request, nonce, csp);
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  });
  if (!session) {
    return redirectToLogin(request, pathname, search, nonce, csp);
  }

  const subscription = await getOwnedSubscription(
    session.user.id,
    subscriptionId,
  );
  if (!subscription) {
    const rewrite = NextResponse.rewrite(new URL("/sayfa-yok", request.url), {
      request: {
        headers: (() => {
          const requestHeaders = new Headers(request.headers);
          requestHeaders.set("x-nonce", nonce);
          requestHeaders.set("Content-Security-Policy", csp);
          return requestHeaders;
        })(),
      },
    });
    rewrite.headers.set("Content-Security-Policy", csp);
    return rewrite;
  }

  return nextWithCsp(request, nonce, csp);
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|icons/|sw.js).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
