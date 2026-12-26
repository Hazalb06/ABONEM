import { NextResponse } from "next/server";

import { exportContainsForbiddenSecrets } from "@/lib/export-data";
import { buildOwnJsonExport } from "@/server/queries/export";
import { getSession } from "@/server/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  const payload = await buildOwnJsonExport(session.user.id);
  if (!payload) {
    return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });
  }

  if (exportContainsForbiddenSecrets(payload)) {
    return NextResponse.json(
      { error: "Dışa aktarma hazırlanamadı." },
      { status: 500 },
    );
  }

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="abonem-verilerim.json"',
      "Cache-Control": "private, no-store",
    },
  });
}
