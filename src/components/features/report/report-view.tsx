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
import { monthYear, type Translator } from "@/lib/i18n/translate";
import { parseMonthKey, previousMonthKey } from "@/lib/history";
import { DECISION_LABELS } from "@/lib/value";
import type { MonthlyReportPageData } from "@/server/queries/report";
import { getT } from "@/server/i18n";
import { FileTextIcon } from "lucide-react";

function MonthChange({ t, deltaMinor }: { t: Translator; deltaMinor: number }) {
  if (deltaMinor === 0) {
    return <span>{t("Değişmedi")}</span>;
  }
  return (
    <span className={deltaMinor > 0 ? "text-danger" : "text-success"}>
      {deltaMinor > 0 ? "↑ " : "↓ "}
      <MoneyText amountMinor={Math.abs(deltaMinor)} />{" "}
      {deltaMinor > 0 ? t("arttı") : t("azaldı")}
    </span>
  );
}

export async function ReportView({
  data,
  canExport,
}: {
  data: MonthlyReportPageData;
  canExport: boolean;
}) {
  const t = await getT();
  const monthName = (key: string, style: "long" | "short" = "long") => {
    const month = parseMonthKey(key);
    return month
      ? monthYear(t.locale, month.year, month.month - 1, style)
      : key;
  };
  const previousKey = previousMonthKey(data.monthKey);

  if (!data.hasSubscriptions) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Tasarruf raporu")}
          description={t("Abonelik ekleyince aylık rapor burada açılacak.")}
          backHref="/analiz"
          backLabel={t("Analize dön")}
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
          description={t("{ay} raporu", { ay: monthName(data.monthKey) })}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <ReportNav />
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
        description={t("{ay} raporu", { ay: monthName(data.monthKey) })}
        backHref="/analiz"
        backLabel={t("Analize dön")}
        action={
          <div className="flex flex-wrap gap-2 print:hidden">
            {previousKey ? (
              <Link
                href={`/rapor/${previousKey}`}
                prefetch={false}
                className={buttonVariants({ variant: "outline" })}
              >
                {t("Önceki ay")}
              </Link>
            ) : null}
            <PrintButton />
            {canExport ? (
              <DownloadLink href="/api/disa-aktar/csv">
                {t("CSV indir")}
              </DownloadLink>
            ) : null}
          </div>
        }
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
            {t("Geçen ay")}{" "}
            <MoneyText amountMinor={data.numbers.comparison.lastMonthMinor} />
            {" · "}
            <MonthChange
              t={t}
              deltaMinor={data.numbers.comparison.deltaMinor}
            />
          </p>
        ) : null}
        {data.summary ? (
          <p className="mt-3 text-sm text-pretty">{data.summary}</p>
        ) : null}
      </section>

      {data.numbers.missingRate ? (
        <p className="text-warning text-sm">
          {t("Bazı dövizli tutarlar kura eklenemedi.")}
        </p>
      ) : null}

      {data.rateLimited ? (
        <p className="text-warning text-sm text-pretty print:hidden">
          {t("Çok fazla deneme, 1 dakika sonra tekrar dene")}
        </p>
      ) : null}
      {data.aiCommentPremiumOnly ? (
        <p className="text-sm text-pretty print:hidden">
          {t(
            "Bu ayın ücretsiz yapay zekâ yorumu kullanıldı. Yeni yorum Premium ile açılır.",
          )}
        </p>
      ) : data.fallback ? (
        <p className="text-sm text-pretty print:hidden">
          {t(
            "Yapay zekâ şu an kullanılamıyor. Rakamlar ve kural tabanlı öneriler gösteriliyor.",
          )}
        </p>
      ) : data.source === "ai" ? (
        <p className="text-muted-foreground text-sm print:hidden">
          {t("YZ yorumudur, rakamlar uygulamadan gelir.")}
        </p>
      ) : null}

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
          {data.health.length === 0 ? (
            <p className="text-sm text-pretty">
              {t(
                "Bu ay için kayıtlı skor yok. Skorlar, raporu ay içinde açtığında saklanır.",
              )}
            </p>
          ) : null}
          <ul className="flex flex-col gap-3">
            {data.health.map((item) => (
              <li
                key={item.id}
                className="border-border border-b pb-3 last:border-0"
              >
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
                  <p className="font-medium">
                    {item.name}: {t(item.title)}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {t("Neden?")} {t(item.reason)}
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

      <Card>
        <CardHeader>
          <CardTitle>{t("Aylar arası karşılaştırma")}</CardTitle>
          <CardDescription>
            {t("Dövizli tutarlar bugünkü kurla çevrilir.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-border border-b">
                <th scope="col" className="py-2 pr-3 font-medium">
                  {t("Ay")}
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  {t("Aylık karşılığı")}
                </th>
                <th scope="col" className="py-2 font-medium">
                  {t("Değişim")}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.months.map((row) => (
                <tr key={row.monthKey} className="border-border border-b">
                  <th scope="row" className="py-2 pr-3 font-normal">
                    {monthName(row.monthKey, "short")}
                  </th>
                  <td className="py-2 pr-3">
                    <MoneyText amountMinor={row.totalMinor} />
                  </td>
                  <td className="py-2">
                    <MonthChange t={t} deltaMinor={row.deltaMinor} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
