import { NextResponse } from "next/server";

import { isCronAuthorized } from "@/server/cron-auth";
import { runReminderJob } from "@/server/reminders";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const result = await runReminderJob();
  return NextResponse.json({ ok: true, ...result });
}
