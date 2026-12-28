import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { buttonVariants } from "@/components/ui/button";
import type { MoneyTotal } from "@/lib/calc";
import { getT } from "@/server/i18n";

export async function YearSpendCard({
  year,
  total,
}: {
  year: number;
  total: MoneyTotal;
}) {
  const t = await getT();
  return (
    <section className="bg-card ring-foreground/10 rounded-xl p-4 ring-1">
      <p className="text-muted-foreground text-sm">
        {t("Bu yıl aboneliklere ne kadar verdin")}
      </p>
      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
        <MoneyText amountMinor={total.totalMinor} />
      </p>
      <p className="text-muted-foreground mt-2 text-sm text-pretty">
        {t("{yil} yılında kayıtlardaki gerçek ödemelerin toplamı.", {
          yil: String(year),
        })}
      </p>
      {total.missingRate ? (
        <p className="text-warning mt-2 text-sm">
          {t("Bazı dövizlerin kuru yok; toplam eksik olabilir.")}
        </p>
      ) : null}
      <Link
        href={`/rapor/yil/${year}`}
        className={`${buttonVariants({ variant: "outline" })} mt-4`}
      >
        {t("Yıl sonu özetini aç")}
      </Link>
    </section>
  );
}
