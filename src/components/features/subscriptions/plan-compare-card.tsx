import { MoneyText } from "@/components/features/money-text";
import { type FxRates } from "@/lib/calc";
import { planLabel } from "@/lib/i18n/translate";
import { findPlanComparison } from "@/lib/value";
import type { CatalogPlanHint } from "@/lib/value";
import { getT } from "@/server/i18n";

export async function PlanCompareCard({
  plans,
  rates,
}: {
  plans: CatalogPlanHint[];
  rates: FxRates;
}) {
  const comparison = findPlanComparison({ plans }, rates);
  if (!comparison) {
    return null;
  }

  const t = await getT();

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Bireysel ve aile planı")}</h2>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground text-sm">
            {t("Bireysel kişi başı")}
          </dt>
          <dd>
            <MoneyText amountMinor={comparison.individualMonthlyMinor} />
            <span className="text-muted-foreground text-sm">
              {" "}
              {planLabel(t, comparison.individualName)}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">
            {t("Aile planında kişi başı")}
          </dt>
          <dd>
            <MoneyText amountMinor={comparison.familyPerPersonMinor} />
            <span className="text-muted-foreground text-sm">
              {" "}
              {t("({kisi} kişi)", { kisi: comparison.familyMembers })}
            </span>
          </dd>
        </div>
      </dl>
      <p className="text-sm text-pretty">
        {comparison.familyCheaper
          ? t("Aile planı kişi başı daha ucuz. Paylaşmayı düşünebilirsin.")
          : t("Bu serviste aile planı kişi başı daha ucuz değil.")}
      </p>
    </section>
  );
}
