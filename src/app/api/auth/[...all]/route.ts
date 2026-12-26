import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";

import {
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

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname;
  const rule = authRateLimitRule(pathname);

  if (rule) {
    const ip = clientIpFromHeaders(request.headers);
    const allowed = await consumeRateLimit(
      `${rule.name}:${ip}`,
      rule.max,
      rule.windowMs,
    );
    if (!allowed) {
      return NextResponse.json(
        { error: RATE_LIMIT_MESSAGE, message: RATE_LIMIT_MESSAGE },
        { status: 429 },
      );
    }
  }

  return handler.POST(request);
}
