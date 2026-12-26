import { MoneyText } from "@/components/features/money-text";
import type { SubscriptionValue } from "@/lib/value";
import { getT } from "@/server/i18n";

export async function ProfitBars({ items }: { items: SubscriptionValue[] }) {
  const t = await getT();
  const max = Math.max(
    1,
    ...items.map((item) => Math.abs(item.profitMinor ?? 0)),
  );

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => {
        const profit = item.profitMinor ?? 0;
        const width = Math.round((Math.abs(profit) / max) * 100);
        const positive = profit >= 0;
        return (
          <li key={item.id} className="flex flex-col gap-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="font-medium">{item.name}</span>
              <span className={positive ? "text-success" : "text-danger"}>
                {positive ? t("Kâr") : t("Zarar")}{" "}
                {item.profitMinor === null ? (
                  "—"
                ) : (
                  <MoneyText amountMinor={Math.abs(item.profitMinor)} />
                )}
              </span>
            </div>
            <div
              className="bg-muted h-3 overflow-hidden rounded-full"
              role="meter"
              aria-label={t("{ad} kâr zarar çubuğu", { ad: item.name })}
              aria-valuemin={0 - max}
              aria-valuemax={max}
              aria-valuenow={profit}
            >
              <div
                className={positive ? "bg-success h-full" : "bg-danger h-full"}
                style={{ width: `${width}%` }}
              />
            </div>
            <p className="text-muted-foreground text-xs">
              {t("Biçilen değer eksi maliyet")}
              {item.perceivedValueMinor !== null ? (
                <>
                  {": "}
                  <MoneyText amountMinor={item.perceivedValueMinor} />
                </>
              ) : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
