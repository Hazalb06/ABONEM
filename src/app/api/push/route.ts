import { NextResponse } from "next/server";

import {
  MAX_PUSH_DEVICES,
  pushSubscribeSchema,
  pushUnsubscribeSchema,
} from "@/lib/push";
import { jsonBodyTooLarge } from "@/lib/request-body";
import { PUSH_LIMIT, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { consumeRateLimit } from "@/server/rate-limit";
import { canSendPush } from "@/server/push";
import { prisma } from "@/server/db";
import { getSession } from "@/server/session";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  if (jsonBodyTooLarge(request)) {
    return NextResponse.json({ error: "Kayıt geçersiz." }, { status: 400 });
  }

  if (
    !(await consumeRateLimit(
      `push:${session.user.id}`,
      PUSH_LIMIT.max,
      PUSH_LIMIT.windowMs,
    ))
  ) {
    return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Kayıt okunamadı." }, { status: 400 });
  }

  const parsed = pushSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Kayıt geçersiz." }, { status: 400 });
  }

  if (!canSendPush()) {
    return NextResponse.json(
      { error: "Telefon bildirimleri şu an kapalı." },
      { status: 503 },
    );
  }

  await prisma.pushSubscription.upsert({
    where: { endpoint: parsed.data.endpoint },
    create: {
      userId: session.user.id,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
    update: {
      userId: session.user.id,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
  });

  const extra = await prisma.pushSubscription.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    skip: MAX_PUSH_DEVICES,
    select: { id: true },
  });
  if (extra.length > 0) {
    await prisma.pushSubscription.deleteMany({
      where: { id: { in: extra.map((row) => row.id) } },
    });
  }

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  if (
    !(await consumeRateLimit(
      `push:${session.user.id}`,
      PUSH_LIMIT.max,
      PUSH_LIMIT.windowMs,
    ))
  ) {
    return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 });
  }

  if (jsonBodyTooLarge(request)) {
    return NextResponse.json({ error: "Kayıt geçersiz." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Kayıt okunamadı." }, { status: 400 });
  }

  const parsed = pushUnsubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Kayıt geçersiz." }, { status: 400 });
  }

  await prisma.pushSubscription.deleteMany({
    where: {
      userId: session.user.id,
      endpoint: parsed.data.endpoint,
    },
  });

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
