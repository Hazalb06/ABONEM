"use client";

import { MoneyText } from "@/components/features/money-text";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { MoneyTotal } from "@/lib/calc";
import { rich } from "@/lib/i18n/rich";
import { useT } from "@/components/i18n-provider";

type SummaryCardsProps = {
  monthly: MoneyTotal;
  yearly: MoneyTotal;
  remaining: MoneyTotal;
  activeCount: number;
  trial: MoneyTotal & { count: number };
};

export function SummaryCards({
  monthly,
  yearly,
  remaining,
  activeCount,
  trial,
}: SummaryCardsProps) {
  const t = useT();
  return (
    <section aria-labelledby="aylik-toplam-baslik">
      <h2 id="aylik-toplam-baslik" className="sr-only">
        {t("Aylık toplam")}
      </h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>{t("Aylık toplam")}</CardDescription>
            <CardTitle className="text-2xl font-semibold tracking-tight tabular-nums">
              <MoneyText amountMinor={monthly.totalMinor} />
            </CardTitle>
          </CardHeader>
          {monthly.missingRate ? (
            <p className="text-warning px-4 text-sm">
              {t("Bazı dövizli tutarlar kura eklenemedi.")}
            </p>
          ) : null}
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>{t("Yıllık tutar")}</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              <MoneyText amountMinor={yearly.totalMinor} />
            </CardTitle>
            <p className="text-muted-foreground text-xs text-pretty">
              {t("Aboneliklerin böyle devam ederse")}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>{t("Aktif abonelik")}</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {activeCount}
            </CardTitle>
          </CardHeader>
          {trial.count > 0 ? (
            <p className="text-muted-foreground px-4 text-sm">
              {rich(
                t,
                "{sayi} ücretsiz deneme toplama eklenmedi. Devam ederse aylık {tutar} eklenir.",
                {
                  sayi: trial.count,
                  tutar: <MoneyText amountMinor={trial.totalMinor} />,
                },
              )}
            </p>
          ) : null}
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>{t("Bu ay kalan ödeme")}</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              <MoneyText amountMinor={remaining.totalMinor} />
            </CardTitle>
          </CardHeader>
          {remaining.missingRate ? (
            <p className="text-warning px-4 text-sm">
              {t("Kur eksik tutarlar hariç.")}
            </p>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
