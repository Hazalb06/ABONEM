import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";

import { jsonBodyTooLarge, MAX_JSON_BODY_BYTES } from "@/lib/request-body";
import {
  accountKeyFromBody,
  authRateLimitRule,
  clientIpFromHeaders,
  RATE_LIMIT_MESSAGE,
} from "@/lib/rate-limit";
import { auth } from "@/server/auth";
import { consumeRateLimit } from "@/server/rate-limit";

const handler = toNextJsHandler(auth);

export async function GET(request: Request) {
  return handler.GET(request);
}

function tooMany() {
  return NextResponse.json(
    { error: RATE_LIMIT_MESSAGE, message: RATE_LIMIT_MESSAGE },
    { status: 429 },
  );
}

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname;
  const rule = authRateLimitRule(pathname);

  if (rule) {
    if (jsonBodyTooLarge(request)) {
      return NextResponse.json({ error: "İstek geçersiz." }, { status: 400 });
    }

    const ip = clientIpFromHeaders(request.headers);
    // Form gövdesi hesap başına sınırı atlatabilirdi; uygulama yalnızca JSON gönderir.
    const contentType = request.headers.get("content-type")?.toLowerCase();
    if (contentType && !contentType.startsWith("application/json")) {
      return NextResponse.json({ error: "İstek geçersiz." }, { status: 415 });
    }
    const raw = await request
      .clone()
      .text()
      .catch(() => "");
    if (raw.length > MAX_JSON_BODY_BYTES) {
      return NextResponse.json({ error: "İstek geçersiz." }, { status: 400 });
    }
    let body: unknown = null;
    try {
      body = JSON.parse(raw);
    } catch {
      body = null;
    }
    const account = accountKeyFromBody(body);

    if (
      account &&
      !(await consumeRateLimit(
        `${rule.name}:${ip}:${account}`,
        rule.account.max,
        rule.account.windowMs,
      ))
    ) {
      return tooMany();
    }
    if (
      !(await consumeRateLimit(
        `${rule.name}-ip:${ip}`,
        rule.ip.max,
        rule.ip.windowMs,
      ))
    ) {
      return tooMany();
    }
  }

  return handler.POST(request);
}
