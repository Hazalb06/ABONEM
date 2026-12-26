import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { MoneyText } from "@/components/features/money-text";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { ReportNav } from "@/components/features/report/report-nav";
import { currentMonthKey } from "@/lib/history";
import { hasFeature } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { getYearReportPageData } from "@/server/queries/report";
import { requireUser } from "@/server/session";
import { SparklesIcon } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Yılın aboneliği") };
}

async function YearContent({ params }: { params: Promise<{ yil: string }> }) {
  const t = await getT();
  const user = await requireUser();
  const { yil } = await params;
  const year = Number(yil);
  if (
    !Number.isInteger(year) ||
    year < 2020 ||
    String(year) > currentMonthKey().slice(0, 4)
  ) {
    notFound();
  }

  if (!(await hasFeature(user, "ai_report"))) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Yılın aboneliği")}
          description={t("Yıl sonu özeti Premium ile açılır.")}
        />
        <PremiumLock
          title={t("Yılın aboneliği")}
          description={t("Toplam harcama ve en çok kullandığın abonelik.")}
        />
      </div>
    );
  }

  const data = await getYearReportPageData(user.id, year);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Yılın aboneliği")}
        description={t("{yil} yılı özeti", { yil: String(year) })}
      />
      <ReportNav />
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />
      {data.countOwnShareOnly ? (
        <p className="text-muted-foreground text-sm">
          {t("Paylaşılan aboneliklerde toplam yalnızca senin payını sayar.")}
        </p>
      ) : null}
      {!data.summary.hasData ? (
        <EmptyState
          icon={<SparklesIcon className="size-8" />}
          title={t("Bu yıl veri yok")}
          description={t("Bu yıl için hesaplanacak harcama bulunamadı.")}
        />
      ) : (
        <>
          <section>
            <p className="text-muted-foreground text-sm">
              {t("Toplam harcama")}
            </p>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              <MoneyText amountMinor={data.summary.total.totalMinor} />
            </p>
          </section>
          {data.summary.mostUsed ? (
            <section className="bg-card ring-foreground/10 rounded-xl p-4 ring-1">
              <h2 className="text-lg font-semibold">
                {t("En çok kullanılan")}
              </h2>
              <p className="mt-2">
                {data.summary.mostUsed.name} ·{" "}
                {t("{adet} gün kullandın", {
                  adet: data.summary.mostUsed.usageCount,
                })}
              </p>
            </section>
          ) : (
            <p className="text-sm text-pretty">
              {t(
                "Bu yıl kullanım işareti yok. Aboneliğini kullandığın gün işaretlersen burada görünür.",
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function YearReportPage({
  params,
}: {
  params: Promise<{ yil: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <YearContent params={params} />
    </Suspense>
  );
}
