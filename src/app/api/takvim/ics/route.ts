import { NextResponse } from "next/server";

import { buildRenewalCalendar } from "@/lib/ics";
import { getCalendarData } from "@/server/queries/calendar";
import { getSession } from "@/server/session";
import { getT } from "@/server/i18n";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  const data = await getCalendarData(session.user.id);
  const body = buildRenewalCalendar({
    items: data.subscriptions,
    t: await getT(),
  });

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="abonem-yenilemeler.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}
