import { MoneyText } from "@/components/features/money-text";
import { monthSpendChange, type MonthSpend } from "@/lib/history";
import { getT } from "@/server/i18n";

export async function MonthSpendSummary({
  history,
}: {
  history: MonthSpend[];
}) {
  const t = await getT();
  const change = monthSpendChange(history);
  if (!change) {
    return null;
  }

  return (
    <section className="bg-card ring-foreground/10 rounded-xl p-4 ring-1">
      <h2 className="text-base font-medium">{t("Bu ayın özeti")}</h2>
      <p className="mt-2 text-sm text-pretty">
        {t("Bu ay")} <MoneyText amountMinor={change.thisMonthMinor} />{" "}
        {t("harcadın.")}{" "}
        {change.deltaMinor === 0 ? (
          t("Geçen ayla aynı.")
        ) : (
          <>
            {t("Geçen aydan")}{" "}
            <MoneyText amountMinor={Math.abs(change.deltaMinor)} />{" "}
            {change.deltaMinor > 0 ? t("fazla.") : t("az.")}
          </>
        )}
      </p>
    </section>
  );
}
