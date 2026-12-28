import { NextResponse } from "next/server";
import { z } from "zod";

import { appBaseUrl } from "@/server/iyzico";
import { completeCheckoutByToken } from "@/server/premium-billing";

const tokenSchema = z.string().trim().min(1).max(200);

async function readRawToken(request: Request): Promise<string | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && "token" in body) {
      const token = (body as { token: unknown }).token;
      return typeof token === "string" ? token : null;
    }
    return null;
  }

  const form = await request.formData();
  const token = form.get("token");
  return typeof token === "string" ? token : null;
}

async function handleCallback(request: Request) {
  let token: string | null = null;
  try {
    const raw = await readRawToken(request);
    if (raw && raw.length > 200) {
      return NextResponse.json(
        { error: "Ödeme doğrulanamadı." },
        { status: 400 },
      );
    }
    const parsed = tokenSchema.safeParse(raw);
    token = parsed.success ? parsed.data : null;
  } catch {
    token = null;
  }

  const outcome = token ? await completeCheckoutByToken(token) : "failed";
  const target = new URL("/premium/sonuc", appBaseUrl());
  target.searchParams.set(
    "durum",
    outcome === "success" ? "basarili" : "basarisiz",
  );
  return NextResponse.redirect(target, 303);
}

export async function POST(request: Request) {
  return handleCallback(request);
}

export async function GET() {
  const target = new URL("/premium/sonuc", appBaseUrl());
  target.searchParams.set("durum", "basarisiz");
  return NextResponse.redirect(target, 303);
}
