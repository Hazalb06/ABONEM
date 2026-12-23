import { createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_PREFIX = "unsubscribe:";

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string): string | null {
  try {
    return Buffer.from(value, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

function sign(userId: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`${TOKEN_PREFIX}${userId}`)
    .digest("base64url");
}

export function createUnsubscribeToken(userId: string, secret: string): string {
  return `${encode(userId)}.${sign(userId, secret)}`;
}

export function readUnsubscribeToken(
  token: string,
  secret: string,
): string | null {
  const trimmed = token.trim();
  const separator = trimmed.lastIndexOf(".");
  if (separator <= 0 || separator === trimmed.length - 1) {
    return null;
  }

  const userId = decode(trimmed.slice(0, separator));
  const signature = trimmed.slice(separator + 1);
  if (!userId || userId.length > 64) {
    return null;
  }

  const expected = sign(userId, secret);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }

  return userId;
}
