"use client";

import { MoneyText } from "@/components/features/money-text";
import type { MonthSpend } from "@/lib/history";
import { monthYear } from "@/lib/i18n/translate";
import { useT } from "@/components/i18n-provider";

export function MonthSpendTable({
  series,
  caption,
}: {
  series: MonthSpend[];
  caption: string;
}) {
  const t = useT();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-0 text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-border text-muted-foreground border-b">
            <th className="py-2 pr-3 font-medium">{t("Ay")}</th>
            <th className="py-2 font-medium">{t("Tutar")}</th>
          </tr>
        </thead>
        <tbody>
          {series.map((item) => (
            <tr key={item.key} className="border-border/70 border-b">
              <td className="py-2 pr-3">
                {t.locale === "tr"
                  ? item.label
                  : monthYear(t.locale, item.year, item.month - 1, "short")}
              </td>
              <td className="py-2 tabular-nums">
                <MoneyText amountMinor={item.totalMinor} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
