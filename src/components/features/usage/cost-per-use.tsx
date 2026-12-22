import { StatusCue } from "@/components/features/status-cue";
import { MoneyText } from "@/components/features/money-text";
import { COST_BAND_LABELS, type CostPerUseResult } from "@/lib/usage";
import { cn } from "@/lib/utils";

const BAND_TONE = {
  cheap: "success",
  fair: "warning",
  expensive: "danger",
} as const;

type CostPerUseProps = {
  result: CostPerUseResult | null;
  missingRate?: boolean;
  className?: string;
};

export function CostPerUse({
  result,
  missingRate = false,
  className,
}: CostPerUseProps) {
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
        Bu ay hiç kullanılmadı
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
    </div>
  );
}
