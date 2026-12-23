import { MoneyText } from "@/components/features/money-text";
import {
  CATEGORY_SWATCH_CLASS,
  categorySlugOf,
} from "@/lib/category-chart";
import type { CategorySpendRow } from "@/lib/history";
import { cn } from "@/lib/utils";

export function CategorySpendTable({ rows }: { rows: CategorySpendRow[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-0 text-left text-sm">
        <caption className="sr-only">Kategori dağılımı tutar ve yüzde</caption>
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="py-2 pr-3 font-medium">Kategori</th>
            <th className="py-2 pr-3 font-medium">Tutar</th>
            <th className="py-2 font-medium">Yüzde</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.slug} className="border-b border-border/70">
              <td className="py-2 pr-3">
                <span className="inline-flex items-center gap-2">
                  <span
                    className={cn(
                      "size-3 shrink-0 rounded-sm",
                      CATEGORY_SWATCH_CLASS[categorySlugOf(row.slug)],
                    )}
                    aria-hidden="true"
                  />
                  {row.name}
                </span>
              </td>
              <td className="py-2 pr-3 tabular-nums">
                <MoneyText amountMinor={row.amountMinor} />
              </td>
              <td className="py-2 tabular-nums">%{row.percent}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
