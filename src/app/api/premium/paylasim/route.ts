import { NextResponse } from "next/server";

import { hasFeature } from "@/server/entitlements";
import { getSession } from "@/server/session";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  if (!(await hasFeature(session.user, "shared"))) {
    return NextResponse.json(
      { error: "Bu özellik Premium ile açılır." },
      { status: 403 },
    );
  }

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
