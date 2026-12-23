import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChartPieIcon } from "lucide-react";

import {
  CategoryChart,
  HistoryChart,
  ProjectionChart,
} from "@/components/features/analysis/analysis-charts";
import { AnalysisSkeleton } from "@/components/features/analysis/analysis-skeleton";
import { CategorySpendTable } from "@/components/features/analysis/category-spend-table";
import { MonthSpendTable } from "@/components/features/analysis/month-spend-table";
import { PeriodSelector } from "@/components/features/analysis/period-selector";
import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { MoneyText } from "@/components/features/money-text";
import { PageHeader } from "@/components/features/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isAnalysisPeriod, type AnalysisPeriod } from "@/lib/history";
import { getAnalysisData } from "@/server/queries/analysis";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Analiz",
};

const PERIOD_COPY: Record<AnalysisPeriod, { title: string; description: string }> =
  {
    "bu-ay": {
      title: "Bu ay",
      description: "Aylık eşdeğer harcama. Ana sayfadaki toplamla aynıdır.",
    },
    "son-3-ay": {
      title: "Son 3 ay",
      description: "Son 3 ayda gerçekleşen ödemelerin toplamı.",
    },
    "bu-yil": {
      title: "Bu yıl",
      description: "Bu yıl başından bugüne gerçekleşen ödemeler.",
    },
  };

async function AnalysisContent({
  searchParams,
}: {
  searchParams: Promise<{ donem?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const period = isAnalysisPeriod(params.donem) ? params.donem : "bu-ay";
  const data = await getAnalysisData(user.id, period);
  const copy = PERIOD_COPY[period];

  if (!data.hasSubscriptions) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Analiz"
          description="Harcama dağılımı aboneliklerin oluşunca burada açılacak."
        />
        <EmptyState
          icon={<ChartPieIcon className="size-8" />}
          title="Henüz analiz yok"
          description="En az bir abonelik ekleyince kategori dağılımını görebileceksin."
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              Abonelik ekle
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Analiz"
        description="Kategori dağılımı, son 12 ay ve gelecek 12 ay projeksiyonu."
      />
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />
      <PeriodSelector period={period} />
      <section aria-labelledby="donem-toplam-baslik">
        <h2 id="donem-toplam-baslik" className="sr-only">
          {copy.title} toplamı
        </h2>
        <p className="text-sm text-muted-foreground">{copy.description}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
          <MoneyText amountMinor={data.periodTotal.totalMinor} />
        </p>
        {data.periodTotal.missingRate ? (
          <p className="mt-1 text-sm text-warning">
            Bazı dövizli tutarlar kura eklenemedi.
          </p>
        ) : null}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Kategori dağılımı</CardTitle>
          <CardDescription>
            Her dilim bir kategoridir. Tutar ve yüzde aşağıdaki tabloda da yazar.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {data.categoryRows.length === 0 ? (
            <EmptyState
              icon={<ChartPieIcon className="size-8" />}
              title="Henüz yeterli veri yok"
              description="Bu dönemde hesaplanacak harcama bulunamadı."
            />
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
                <div
                  role="img"
                  aria-label="Kategori dağılımı halka grafiği. Ayrıntılar tabloda."
                >
                  <CategoryChart rows={data.categoryRows} />
                </div>
                <CategorySpendTable rows={data.categoryRows} />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aylık harcama trendi</CardTitle>
          <CardDescription>
            Son 12 ay. Başlangıç, iptal ve fiyat geçmişine göre hesaplanır.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {data.hasHistory ? (
            <>
              <div
                role="img"
                aria-label="Son 12 ay harcama çubuk grafiği. Ayrıntılar tabloda."
              >
                <HistoryChart series={data.history} />
              </div>
              <MonthSpendTable
                series={data.history}
                caption="Son 12 ay harcama tutarları"
              />
            </>
          ) : (
            <EmptyState
              icon={<ChartPieIcon className="size-8" />}
              title="Henüz yeterli veri yok"
              description="Geçmiş ayları görmek için aboneliklerinin biraz daha eski olması gerekir."
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gelecek 12 ay projeksiyonu</CardTitle>
          <CardDescription>
            Yıllık ödemeler yenilendiği ayda tepe yapar.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div
            role="img"
            aria-label="Gelecek 12 ay harcama projeksiyonu. Ayrıntılar tabloda."
          >
            <ProjectionChart series={data.projection} />
          </div>
          <MonthSpendTable
            series={data.projection}
            caption="Gelecek 12 ay tahmini harcama"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ donem?: string }>;
}) {
  return (
    <Suspense fallback={<AnalysisSkeleton />}>
      <AnalysisContent searchParams={searchParams} />
    </Suspense>
  );
}
