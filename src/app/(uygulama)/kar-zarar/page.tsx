import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ScaleIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { MoneyText } from "@/components/features/money-text";
import { PageHeader } from "@/components/features/page-header";
import { DecisionList } from "@/components/features/value/decision-list";
import { OverlapWarnings } from "@/components/features/value/overlap-warning";
import { ProfitBars } from "@/components/features/value/profit-bars";
import { MatrixChart } from "@/components/features/value/value-charts";
import { ValueSkeleton } from "@/components/features/value/value-skeleton";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { highCostThreshold } from "@/lib/value";
import { getT } from "@/server/i18n";
import { getValuePageData } from "@/server/queries/value";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Kâr/zarar") };
}

async function ValueContent() {
  const t = await getT();
  const user = await requireUser();
  const data = await getValuePageData(user.id);

  if (!data.hasSubscriptions) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Kâr/zarar")}
          description={t(
            "Abonelik ekleyince değer skoru ve kararlar burada açılacak.",
          )}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <EmptyState
          icon={<ScaleIcon className="size-8" />}
          title={t("Henüz kâr/zarar yok")}
          description={t(
            "En az bir abonelik ekleyince hangi aboneliği tutacağını görebilirsin.",
          )}
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              {t("Abonelik ekle")}
            </Link>
          }
        />
      </div>
    );
  }

  const highCostMinor = highCostThreshold(data.rates);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Kâr/zarar")}
        description={t(
          "Her abonelik için değer skoru ve kurala dayalı öneri. Son karar senin.",
        )}
        backHref="/analiz"
        backLabel={t("Analize dön")}
      />
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />

      <section aria-labelledby="tasarruf-baslik">
        <h2 id="tasarruf-baslik" className="sr-only">
          {t("Tasarruf özeti")}
        </h2>
        <p className="text-muted-foreground text-sm">
          {t("Önerilen iptallerin aylık eşdeğer toplamı.")}
        </p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {t("Tümünü uygularsan aylık")}{" "}
          <MoneyText amountMinor={data.cancelMonthlyMinor} />
          {", "}
          {t("yıllık")} <MoneyText amountMinor={data.cancelYearlyMinor} />{" "}
          {t("tasarruf")}
        </p>
        {data.missingRate ? (
          <p className="text-warning mt-1 text-sm">
            {t("Bazı dövizli tutarlar kura eklenemedi.")}
          </p>
        ) : null}
      </section>

      <OverlapWarnings overlaps={data.overlaps} />

      <Card>
        <CardHeader>
          <CardTitle>{t("Kâr/zarar matrisi")}</CardTitle>
          <CardDescription>
            {t("Yatay eksen aylık maliyet, dikey eksen aylık kullanım.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div
            role="img"
            aria-label={t("Kâr/zarar matrisi. Ayrıntılar listede.")}
          >
            <MatrixChart items={data.items} highCostMinor={highCostMinor} />
          </div>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            <li className="bg-success/10 rounded-lg px-3 py-2">
              {t("Değerli")}
            </li>
            <li className="bg-secondary/40 rounded-lg px-3 py-2">
              {t("Pahalı ama kullanılıyor")}
            </li>
            <li className="bg-warning/10 rounded-lg px-3 py-2">
              {t("Ucuz ama gereksiz")}
            </li>
            <li className="bg-danger/10 rounded-lg px-3 py-2">{t("Zarar")}</li>
          </ul>
          <p className="text-muted-foreground text-sm">
            {t(
              "Skor: kullanım %40, maliyet %30, önem %20, tazelik %10. Muadil varsa 10 puan düşer.",
            )}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Kâr/zarar çubuğu")}</CardTitle>
          <CardDescription>
            {t("Önem derecene göre biçtiğin değer eksi maliyet.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfitBars items={data.items} />
        </CardContent>
      </Card>

      <section aria-labelledby="karar-baslik" className="flex flex-col gap-3">
        <h2 id="karar-baslik" className="text-lg font-semibold">
          {t("Kararlar")}
        </h2>
        <p className="text-muted-foreground text-sm">
          {t("Öneri dili yönlendiricidir. Uygula veya yoksay, karar senin.")}
        </p>
        <DecisionList items={data.items} cancelLinks={data.cancelLinks} />
      </section>
    </div>
  );
}

export default function ValuePage() {
  return (
    <Suspense fallback={<ValueSkeleton />}>
      <ValueContent />
    </Suspense>
  );
}
