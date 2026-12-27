import { createHash } from "node:crypto";

import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";

import { jsonBodyTooLarge } from "@/lib/request-body";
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

/** Upstash'te e-posta açık durmasın diye anahtar özetlenir. */
function hashKey(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname;
  const rule = authRateLimitRule(pathname);

  if (rule) {
    if (jsonBodyTooLarge(request)) {
      return NextResponse.json({ error: "İstek geçersiz." }, { status: 400 });
    }

    const ip = clientIpFromHeaders(request.headers);
    const body: unknown = await request
      .clone()
      .json()
      .catch(() => null);
    const account = accountKeyFromBody(body);

    if (
      account &&
      !(await consumeRateLimit(
        `${rule.name}:${hashKey(`${ip}:${account}`)}`,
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
