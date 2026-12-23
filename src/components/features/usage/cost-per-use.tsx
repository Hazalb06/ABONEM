import { StatusCue } from "@/components/features/status-cue";
import { MoneyText } from "@/components/features/money-text";
import {
  COST_BAND_LABELS,
  USAGE_BASIS_LABELS,
  type CostPerUseResult,
  type UsageBasis,
} from "@/lib/usage";
import { cn } from "@/lib/utils";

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
  if (free) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        Deneme süresinde ücretsiz
      </p>
    );
  }

  if (missingRate || result === null) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        Kullanım başı maliyet için kur bilgisi yok
      </p>
    );
  }

  if (result.kind === "unused") {
    return (
      <StatusCue tone="warning" className={className}>
        {basis === "estimate"
          ? "Hiç kullanmadığını belirttin"
          : "Bu ay hiç kullanılmadı"}
      </StatusCue>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <p className="text-sm">
        Kullanım başı{" "}
        <MoneyText amountMinor={result.costPerUseMinor} className="font-medium" />
      </p>
      <StatusCue tone={BAND_TONE[result.band]}>
        {COST_BAND_LABELS[result.band]}
      </StatusCue>
      {basis ? (
        <p className="text-xs text-muted-foreground">
          {USAGE_BASIS_LABELS[basis]}
        </p>
      ) : null}
    </div>
  );
}
