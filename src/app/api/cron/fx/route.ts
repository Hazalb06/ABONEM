import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { isCronAuthorized } from "@/server/cron-auth";
import { refreshExchangeRates } from "@/server/fx";
import { FX_CACHE_TAG } from "@/server/queries/fx";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const result = await refreshExchangeRates();
  revalidateTag(FX_CACHE_TAG, { expire: 0 });

  if (!result.ok) {
    return NextResponse.json({ ok: false, fallback: true });
  }

  return NextResponse.json({ ok: true, date: result.dateIso });
}
