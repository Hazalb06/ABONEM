import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarIcon } from "lucide-react";

import { CalendarBoard } from "@/components/features/calendar/calendar-board";
import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  buildMonthGrid,
  listUpcomingPayments,
  monthParam,
  parseMonthParam,
  shiftMonth,
} from "@/lib/calendar";
import { getCalendarData } from "@/server/queries/calendar";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Takvim") };
}

async function CalendarContent({
  searchParams,
}: {
  searchParams: Promise<{ ay?: string; gun?: string }>;
}) {
  const t = await getT();
  const user = await requireUser();
  const params = await searchParams;
  const data = await getCalendarData(user.id);
  const { year, monthIndex } = parseMonthParam(params.ay);
  const prev = shiftMonth(year, monthIndex, -1);
  const next = shiftMonth(year, monthIndex, 1);
  const days = buildMonthGrid({
    year,
    monthIndex,
    items: data.subscriptions,
    rates: data.rates,
  });
  const list = listUpcomingPayments(data.subscriptions, data.rates);

  if (data.subscriptions.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Takvim")}
          description={t(
            "Yenileme günlerin abonelik ekleyince burada görünecek.",
          )}
        />
        <EmptyState
          icon={<CalendarIcon className="size-8" />}
          title={t("Takvim henüz boş")}
          description={t("İlk aboneliğini ekle, ödeme günlerini burada gör.")}
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              {t("Abonelik ekle")}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Takvim")}
        description={t(
          "Ödeme günlerin, gün toplamları ve yaklaşan yenilemeler.",
        )}
        action={
          <a
            href="/api/takvim/ics"
            className={buttonVariants({ variant: "outline" })}
          >
            {t("Takvime aktar")}
          </a>
        }
      />
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />
      <CalendarBoard
        year={year}
        monthIndex={monthIndex}
        prevHref={`/takvim?ay=${monthParam(prev.year, prev.monthIndex)}`}
        nextHref={`/takvim?ay=${monthParam(next.year, next.monthIndex)}`}
        days={days}
        list={list}
        initialDay={params.gun}
      />
    </div>
  );
}

export default function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ ay?: string; gun?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <CalendarContent searchParams={searchParams} />
    </Suspense>
  );
}
