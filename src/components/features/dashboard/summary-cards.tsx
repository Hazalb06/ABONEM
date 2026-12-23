import { MoneyText } from "@/components/features/money-text";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { MoneyTotal } from "@/lib/calc";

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
  return (
    <section aria-labelledby="aylik-toplam-baslik">
      <h1 id="aylik-toplam-baslik" className="sr-only">
        Aylık toplam
      </h1>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Aylık toplam</CardDescription>
            <CardTitle className="text-2xl font-semibold tracking-tight tabular-nums">
              <MoneyText amountMinor={monthly.totalMinor} />
            </CardTitle>
          </CardHeader>
          {monthly.missingRate ? (
            <p className="px-4 text-sm text-warning">
              Bazı dövizli tutarlar kura eklenemedi.
            </p>
          ) : null}
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Yıllık projeksiyon</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              <MoneyText amountMinor={yearly.totalMinor} />
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Aktif abonelik</CardDescription>
            <CardTitle className="text-xl tabular-nums">{activeCount}</CardTitle>
          </CardHeader>
          {trial.count > 0 ? (
            <p className="px-4 text-sm text-muted-foreground">
              {trial.count} ücretsiz deneme toplama eklenmedi. Devam ederse
              aylık <MoneyText amountMinor={trial.totalMinor} /> eklenir.
            </p>
          ) : null}
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Bu ay kalan ödeme</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              <MoneyText amountMinor={remaining.totalMinor} />
            </CardTitle>
          </CardHeader>
          {remaining.missingRate ? (
            <p className="px-4 text-sm text-warning">Kur eksik tutarlar hariç.</p>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
