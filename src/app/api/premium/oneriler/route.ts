import { NextResponse } from "next/server";

import { aiEndpointStatus } from "@/lib/alternatives";
import { hasFeature } from "@/server/entitlements";
import { getAlternativesPageData } from "@/server/queries/alternatives";
import { getSession } from "@/server/session";

export async function GET() {
  const session = await getSession();
  const premium = session
    ? await hasFeature(session.user, "ai_suggestions")
    : false;
  const status = aiEndpointStatus({
    loggedIn: Boolean(session),
    premium,
  });

  if (status === 401) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  if (status === 403 || !session) {
    return NextResponse.json(
      { error: "Bu özellik Premium ile açılır." },
      { status: 403 },
    );
  }

  const data = await getAlternativesPageData(session.user.id);
  return NextResponse.json(
    {
      source: data.source,
      fromCache: data.fromCache,
      suggestions: data.suggestions.map((item) => ({
        id: item.id,
        kind: item.kind,
        title: item.title,
        reason: item.reason,
        monthlySaveMinor: item.monthlySaveMinor,
        confidence: item.confidence,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
