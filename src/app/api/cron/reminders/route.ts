import { NextResponse } from "next/server";

import { isCronAuthorized } from "@/server/cron-auth";
import { cleanupExpiredRateLimits } from "@/server/rate-limit";
import { runReminderJob } from "@/server/reminders";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  await cleanupExpiredRateLimits();
  const result = await runReminderJob();
  return NextResponse.json({ ok: true, ...result });
}
