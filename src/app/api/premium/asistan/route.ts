import { NextResponse } from "next/server";

import {
  assistantQuestionSchema,
  assistantRefusal,
  clipAssistantAnswer,
  isOffTopicQuestion,
  ruleAssistantAnswer,
} from "@/lib/assistant";
import { toIsoDateUtc } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { getT } from "@/server/i18n";
import { aiEndpointStatus } from "@/lib/alternatives";
import { hasFeature } from "@/server/entitlements";
import {
  dailyQuotaLimit,
  isAiConfigured,
  streamAssistantAnswer,
} from "@/server/ai/client";
import { consumeDailyQuota, consumeRateLimit } from "@/server/rate-limit";
import { getAssistantPayload } from "@/server/queries/assistant";
import { getSession } from "@/server/session";

export async function POST(request: Request) {
  const session = await getSession();
  const premium = session
    ? await hasFeature(session.user, "ai_report")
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

  const body: unknown = await request.json().catch(() => null);
  const parsed = assistantQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Soru geçersiz." },
      { status: 400 },
    );
  }

  const question = parsed.data.question;
  if (isOffTopicQuestion(question)) {
    return NextResponse.json({ answer: assistantRefusal(), source: "rules" });
  }

  const payload = await getAssistantPayload(session.user.id);
  const t = await getT();
  const formatAmount = (amountMinor: number) =>
    formatMoney(amountMinor, payload.currency, t.locale);

  if (!isAiConfigured()) {
    return NextResponse.json({
      answer: ruleAssistantAnswer(question, payload, formatAmount),
      source: "rules",
    });
  }

  if (!consumeRateLimit(`ai:${session.user.id}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Çok sık denedin. Bir dakika sonra yeniden dene." },
      { status: 429 },
    );
  }

  if (
    !consumeDailyQuota(
      `ai:${session.user.id}`,
      dailyQuotaLimit(),
      toIsoDateUtc(new Date()),
    )
  ) {
    return NextResponse.json(
      { error: "Bugünkü yapay zekâ hakkın doldu. Yarın yeniden deneyebilirsin." },
      { status: 429 },
    );
  }

  try {
    const result = streamAssistantAnswer(payload, question);
    return result.toTextStreamResponse({
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({
      answer: clipAssistantAnswer(
        ruleAssistantAnswer(question, payload, formatAmount),
      ),
      source: "rules",
    });
  }
}
