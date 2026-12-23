"use client";

import { StatusCue } from "@/components/features/status-cue";
import { MoneyText } from "@/components/features/money-text";
import {
  COST_BAND_LABELS,
  USAGE_BASIS_LABELS,
  type CostPerUseResult,
  type UsageBasis,
} from "@/lib/usage";
import { cn } from "@/lib/utils";
import { rich } from "@/lib/i18n/rich";
import { useT } from "@/components/i18n-provider";

const BAND_TONE = {
  cheap: "success",
  fair: "warning",
  expensive: "danger",
} as const;

type CostPerUseProps = {
  result: CostPerUseResult | null;
  basis?: UsageBasis;
  free?: boolean;
  missingRate?: boolean;
  className?: string;
};

export function CostPerUse({
  result,
  basis,
  free = false,
  missingRate = false,
  className,
}: CostPerUseProps) {
  const t = useT();
  if (free) {
    return (
      <p className={cn("text-muted-foreground text-sm", className)}>
        {t("Deneme süresinde ücretsiz")}
      </p>
    );
  }

  if (missingRate || result === null) {
    return (
      <p className={cn("text-muted-foreground text-sm", className)}>
        {t("Kullanım başı maliyet için kur bilgisi yok")}
      </p>
    );
  }

  if (result.kind === "unused") {
    return (
      <StatusCue tone="warning" className={className}>
        {basis === "estimate"
          ? t("Hiç kullanmadığını belirttin")
          : t("Bu ay hiç kullanılmadı")}
      </StatusCue>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <p className="text-sm">
        {rich(t, "Kullanım başı {tutar}", {
          tutar: (
            <MoneyText
              amountMinor={result.costPerUseMinor}
              className="font-medium"
            />
          ),
        })}
      </p>
      {result.band ? (
        <StatusCue tone={BAND_TONE[result.band]}>
          {t(COST_BAND_LABELS[result.band])}
        </StatusCue>
      ) : null}
      {basis ? (
        <p className="text-muted-foreground text-xs">
          {t(USAGE_BASIS_LABELS[basis])}
        </p>
      ) : null}
    </div>
  );
}
