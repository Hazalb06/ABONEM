import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { MoneyText } from "@/components/features/money-text";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { ReportNav } from "@/components/features/report/report-nav";
import { currentMonthKey } from "@/lib/history";
import { getT } from "@/server/i18n";
import { getYearReportPageData } from "@/server/queries/report";
import { requireUser } from "@/server/session";
import { SparklesIcon } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Yıl sonu özeti") };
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

  const data = await getYearReportPageData(user.id, year);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Yıl sonu özeti")}
        description={t("{yil} yılı özeti", { yil: String(year) })}
        backHref="/analiz"
        backLabel={t("Analize dön")}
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="bg-primary text-primary-foreground rounded-xl p-4">
            <p className="text-sm opacity-90">
              {t("Bu yıl aboneliklere ne kadar verdin")}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              <MoneyText amountMinor={data.summary.total.totalMinor} />
            </p>
            <p className="mt-2 text-sm text-pretty opacity-90">
              {t("Tutar değişen ödemeleri, taksitleri, ortak payı ve dövizi kapsar.")}
            </p>
          </section>
          {data.summary.mostUsed ? (
            <section className="bg-success text-success-foreground rounded-xl p-4">
              <h2 className="text-lg font-semibold">{t("En çok kullanılan")}</h2>
              <p className="mt-2 text-pretty">
                {data.summary.mostUsed.name} ·{" "}
                {t("{adet} gün kullandın", {
                  adet: data.summary.mostUsed.usageCount,
                })}
              </p>
            </section>
          ) : (
            <section className="bg-muted rounded-xl p-4">
              <p className="text-sm text-pretty">
                {t(
                  "Bu yıl kullanım işareti yok. Aboneliğini kullandığın gün işaretlersen burada görünür.",
                )}
              </p>
            </section>
          )}
          <section className="bg-warning text-warning-foreground rounded-xl p-4 md:col-span-2">
            <h2 className="text-lg font-semibold">{t("Yılın aboneliği")}</h2>
            <p className="mt-2 text-sm text-pretty">
              {t(
                "Bu özet kayıtlı ödemelerine dayanır. Uydurma kesin fiyatla karşılaştırma yapılmaz.",
              )}
            </p>
          </section>
        </div>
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
