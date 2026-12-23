import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { isCronAuthorized } from "@/server/cron-auth";
import { refreshCatalogPrices } from "@/server/prices";
import { CATALOG_CACHE_TAG } from "@/server/queries/catalog";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const result = await refreshCatalogPrices();
  if (!result.ok) {
    return NextResponse.json({ ok: false });
  }

  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
  return NextResponse.json(result);
}
