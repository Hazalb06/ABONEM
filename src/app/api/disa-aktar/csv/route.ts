import { NextResponse } from "next/server";

import { hasFeature } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { buildSubscriptionsCsv } from "@/server/queries/export";
import { getSession } from "@/server/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  if (!(await hasFeature(session.user, "export"))) {
    return NextResponse.json(
      { error: "Bu özellik Premium ile açılır." },
      { status: 403 },
    );
  }

  const csv = await buildSubscriptionsCsv(session.user.id, await getT());
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="abonem-abonelikler.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
