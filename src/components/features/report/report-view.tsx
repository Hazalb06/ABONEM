import Link from "next/link";

import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { MoneyText } from "@/components/features/money-text";
import { PageHeader } from "@/components/features/page-header";
import { DownloadLink } from "@/components/features/report/download-link";
import { PrintButton } from "@/components/features/report/print-button";
import { ReportNav } from "@/components/features/report/report-nav";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DECISION_LABELS } from "@/lib/value";
import type { MonthlyReportPageData } from "@/server/queries/report";
import { getT } from "@/server/i18n";
import { FileTextIcon } from "lucide-react";

export async function ReportView({
  data,
  canExport,
}: {
  data: MonthlyReportPageData;
  canExport: boolean;
}) {
  const t = await getT();

  if (!data.hasSubscriptions) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Tasarruf raporu")}
          description={t("Abonelik ekleyince aylık rapor burada açılacak.")}
        />
        <EmptyState
          icon={<FileTextIcon className="size-8" />}
          title={t("Henüz rapor yok")}
          description={t("En az bir abonelik ekleyince raporunu görebilirsin.")}
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              {t("Abonelik ekle")}
            </Link>
          }
        />
      </div>
    );
  }

  if (!data.numbers.hasData) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Tasarruf raporu")}
          description={t("{ay} raporu", { ay: data.monthKey })}
        />
        <ReportNav monthKey={data.monthKey} />
        <EmptyState
          icon={<FileTextIcon className="size-8" />}
          title={t("Bu ay veri yok")}
          description={t("Bu ay için hesaplanacak abonelik bulunamadı.")}
        />
      </div>
    );
  }

  return (
    <div className="report-print flex flex-col gap-6">
      <PageHeader
        title={t("Tasarruf raporu")}
        description={t("{ay} raporu", { ay: data.monthKey })}
        action={
          <div className="flex flex-wrap gap-2 print:hidden">
            <PrintButton />
            {canExport ? (
              <DownloadLink href="/api/disa-aktar/csv">
                {t("CSV indir")}
              </DownloadLink>
            ) : null}
          </div>
        }
      />
      <ReportNav monthKey={data.monthKey} />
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

      <section aria-labelledby="rapor-ozet">
        <h2 id="rapor-ozet" className="sr-only">
          {t("Özet")}
        </h2>
        <p className="text-muted-foreground text-sm">
          {t("Aylık eşdeğer harcama. Yıllık ödemeler 12'ye bölünür.")}
        </p>
        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
          <MoneyText amountMinor={data.numbers.total.totalMinor} />
        </p>
        {data.numbers.comparison ? (
          <p className="mt-2 text-sm text-pretty">
            {data.numbers.comparison.deltaMinor === 0
              ? t("Geçen ayla aynı.")
              : data.numbers.comparison.deltaMinor > 0
                ? t("Geçen aydan fazla.")
                : t("Geçen aydan az.")}{" "}
            {t("Geçen ay")}{" "}
            <MoneyText
              amountMinor={data.numbers.comparison.lastMonthMinor}
            />
          </p>
        ) : null}
        {data.summary ? (
          <p className="mt-3 text-sm text-pretty">{data.summary}</p>
        ) : null}
      </section>

      {data.fallback ? (
        <p className="text-sm text-pretty print:hidden">
          {t(
            "Yapay zekâ şu an kullanılamıyor. Rakamlar ve kural tabanlı öneriler gösteriliyor.",
          )}
        </p>
      ) : (
        <p className="text-muted-foreground text-sm print:hidden">
          {t("YZ yorumudur, rakamlar uygulamadan gelir.")}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("En çok değer veren")}</CardTitle>
          </CardHeader>
          <CardContent>
            {data.numbers.mostValuable ? (
              <p>
                {data.numbers.mostValuable.name} · {t("Skor")}{" "}
                {data.numbers.mostValuable.score}
              </p>
            ) : (
              <p>{t("Yok")}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("En az değer veren")}</CardTitle>
          </CardHeader>
          <CardContent>
            {data.numbers.leastValuable ? (
              <p>
                {data.numbers.leastValuable.name} · {t("Skor")}{" "}
                {data.numbers.leastValuable.score}
              </p>
            ) : (
              <p>{t("Yok")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("Abonelik sağlığı")}</CardTitle>
          <CardDescription>
            {t("Her abonelik için skor ve kısa değerlendirme.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-3">
            {data.health.map((item) => (
              <li key={item.id} className="border-border border-b pb-3 last:border-0">
                <p className="font-medium">
                  {item.name} · {t("Skor")} {item.score} ·{" "}
                  {t(DECISION_LABELS[item.decision])}
                </p>
                <p className="text-muted-foreground mt-1 text-sm text-pretty">
                  {item.comment}
                </p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Uygulanabilir öneriler")}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.numbers.suggestions.length === 0 ? (
            <p className="text-sm">{t("Şu an uygulanacak bir öneri yok.")}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {data.numbers.suggestions.map((item) => (
                <li key={item.id}>
                  <p className="font-medium">{t(item.title)}</p>
                  <p className="text-muted-foreground text-sm">
                    {t(item.reason)} {t("Neden?")}
                  </p>
                  <p className="text-success mt-1 text-sm">
                    {t("Aylık tasarruf")}{" "}
                    <MoneyText amountMinor={item.monthlySaveMinor} />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
