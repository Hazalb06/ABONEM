"use client";

import { useMemo, useState } from "react";

import { MoneyText } from "@/components/features/money-text";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { FxRates } from "@/lib/calc";
import {
  changeSimulatorPlan,
  simulatorTotals,
  toggleSimulatorItem,
  type SimulatorItem,
} from "@/lib/simulator";
import { useT } from "@/components/i18n-provider";

export function ScenarioSimulator({
  items: initialItems,
  rates,
}: {
  items: SimulatorItem[];
  rates: FxRates;
}) {
  const t = useT();
  const [items, setItems] = useState(initialItems);
  const totals = useMemo(() => simulatorTotals(items, rates), [items, rates]);

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="senaryo-toplam">
        <h2 id="senaryo-toplam" className="sr-only">
          {t("Yeni toplam")}
        </h2>
        <p className="text-muted-foreground text-sm">{t("Aylık eşdeğer")}</p>
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          <MoneyText amountMinor={totals.monthly.totalMinor} />
        </p>
        <p className="text-muted-foreground mt-2 text-sm">
          {t("Yıllık eşdeğer")}{" "}
          <MoneyText amountMinor={totals.yearly.totalMinor} />
        </p>
      </section>

      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1"
          >
            <div className="flex items-center justify-between gap-3">
              <Label className="min-h-11">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={item.enabled}
                  onChange={(event) =>
                    setItems((current) =>
                      toggleSimulatorItem(
                        current,
                        item.id,
                        event.target.checked,
                      ),
                    )
                  }
                />
                <span>{item.name}</span>
              </Label>
              <MoneyText
                amountMinor={item.priceMinor}
                currency={item.currency}
              />
            </div>
            {item.plans.length > 0 ? (
              <div className="flex flex-col gap-1">
                <Label htmlFor={`plan-${item.id}`}>{t("Plan")}</Label>
                <select
                  id={`plan-${item.id}`}
                  className="border-input bg-background h-11 rounded-lg border px-3 text-sm"
                  value={item.planName}
                  onChange={(event) =>
                    setItems((current) =>
                      changeSimulatorPlan(current, item.id, event.target.value),
                    )
                  }
                >
                  {item.plans.some(
                    (plan) => plan.name === item.planName,
                  ) ? null : (
                    <option value={item.planName}>{item.planName}</option>
                  )}
                  {item.plans.map((plan) => (
                    <option key={plan.name} value={plan.name}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        onClick={() => setItems(initialItems)}
      >
        {t("Başlangıca dön")}
      </Button>
    </div>
  );
}
