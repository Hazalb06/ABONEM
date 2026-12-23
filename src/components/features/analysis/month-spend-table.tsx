import { MoneyText } from "@/components/features/money-text";
import type { MonthSpend } from "@/lib/history";

export function MonthSpendTable({
  series,
  caption,
}: {
  series: MonthSpend[];
  caption: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-0 text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="py-2 pr-3 font-medium">Ay</th>
            <th className="py-2 font-medium">Tutar</th>
          </tr>
        </thead>
        <tbody>
          {series.map((item) => (
            <tr key={item.key} className="border-b border-border/70">
              <td className="py-2 pr-3">{item.label}</td>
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
