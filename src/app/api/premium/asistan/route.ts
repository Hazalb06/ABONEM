import { NextResponse } from "next/server";

import {
  assistantModelPayload,
  assistantQuestionSchema,
  assistantRefusal,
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
import { RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { jsonBodyTooLarge } from "@/lib/request-body";
import { consumeDailyQuota, consumeRateLimit } from "@/server/rate-limit";
import { getAssistantPayload } from "@/server/queries/assistant";
import { getSession } from "@/server/session";

export async function POST(request: Request) {
  const session = await getSession();
  const premium = session ? await hasFeature(session.user, "ai_report") : false;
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

  if (jsonBodyTooLarge(request)) {
    return NextResponse.json({ error: "Soru geçersiz." }, { status: 400 });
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
    return NextResponse.json({
      answer: assistantRefusal(await getT()),
      source: "rules",
    });
  }

  const payload = await getAssistantPayload(session.user.id);
  const t = await getT();
  const formatAmount = (amountMinor: number) =>
    formatMoney(amountMinor, payload.currency, t.locale);

  if (!isAiConfigured()) {
    return NextResponse.json({
      answer: ruleAssistantAnswer(question, payload, formatAmount, t),
      source: "rules",
    });
  }

  if (!(await consumeRateLimit(`ai:${session.user.id}`, 10, 60_000))) {
    return NextResponse.json(
      { error: RATE_LIMIT_MESSAGE },
      { status: 429 },
    );
  }

  if (
    !(await consumeDailyQuota(
      `ai:${session.user.id}`,
      dailyQuotaLimit(),
      toIsoDateUtc(new Date()),
    ))
  ) {
    return NextResponse.json(
      {
        error: "Bugünkü yapay zekâ hakkın doldu. Yarın yeniden deneyebilirsin.",
      },
      { status: 429 },
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answered = false;
      for await (const part of streamAssistantAnswer(
        assistantModelPayload(payload, formatAmount, t),
        question,
      )) {
        answered ||= part.trim().length > 0;
        controller.enqueue(encoder.encode(part));
      }
      // Yapay zekâ hata verirse kullanıcı boş ekran görmez.
      if (!answered) {
        controller.enqueue(
          encoder.encode(
            ruleAssistantAnswer(question, payload, formatAmount, t),
          ),
        );
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "private, no-store",
    },
  });
}
