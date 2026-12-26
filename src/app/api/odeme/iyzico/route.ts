import { NextResponse } from "next/server";

import { appBaseUrl } from "@/server/iyzico";
import { completeCheckoutByToken } from "@/server/premium-billing";

async function readToken(request: Request): Promise<string | null> {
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
    token = await readToken(request);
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
