"use client";

import { MoneyText } from "@/components/features/money-text";
import { CATEGORY_SWATCH_CLASS, categorySlugOf } from "@/lib/category-chart";
import type { CategorySpendRow } from "@/lib/history";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n-provider";

export function CategorySpendTable({ rows }: { rows: CategorySpendRow[] }) {
  const t = useT();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-0 text-left text-sm">
        <caption className="sr-only">
          {t("Kategori dağılımı tutar ve yüzde")}
        </caption>
        <thead>
          <tr className="border-border text-muted-foreground border-b">
            <th className="py-2 pr-3 font-medium">{t("Kategori")}</th>
            <th className="py-2 pr-3 font-medium">{t("Tutar")}</th>
            <th className="py-2 font-medium">{t("Yüzde")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.slug} className="border-border/70 border-b">
              <td className="py-2 pr-3">
                <span className="inline-flex items-center gap-2">
                  <span
                    className={cn(
                      "size-3 shrink-0 rounded-sm",
                      CATEGORY_SWATCH_CLASS[categorySlugOf(row.slug)],
                    )}
                    aria-hidden="true"
                  />
                  {t(row.name)}
                </span>
              </td>
              <td className="py-2 pr-3 tabular-nums">
                <MoneyText amountMinor={row.amountMinor} />
              </td>
              <td className="py-2 tabular-nums">
                {t.locale === "tr" ? `%${row.percent}` : `${row.percent}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
