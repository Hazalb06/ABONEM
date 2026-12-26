"use client";

import { useMemo, useState } from "react";

import { useBaseCurrency } from "@/components/base-currency-provider";
import { CheckInButton } from "@/components/features/usage/check-in-button";
import { CostPerUse } from "@/components/features/usage/cost-per-use";
import {
  costPerUse,
  resolveMonthlyUsage,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";

type SubscriptionUsagePanelProps = {
  subscriptionId: string;
  status: UsageStatus;
  monthlyMinor: number | null;
  checkInCount30: number;
  fullWindow: boolean;
  frequency: UsageFrequencyValue | null;
  checkedInToday: boolean;
  compact?: boolean;
};

export function SubscriptionUsagePanel({
  subscriptionId,
  status,
  monthlyMinor,
  checkInCount30,
  fullWindow,
  frequency,
  checkedInToday,
  compact = false,
}: SubscriptionUsagePanelProps) {
  const { tryRate } = useBaseCurrency();
  const [localCount, setLocalCount] = useState(checkInCount30);
  const [localCheckedToday, setLocalCheckedToday] = useState(checkedInToday);

  const { count: usageCount, basis } = resolveMonthlyUsage({
    checkInCount30: localCount,
    fullWindow,
    frequency,
  });

  const result = useMemo(() => {
    if (monthlyMinor === null) {
      return null;
    }
    return costPerUse(monthlyMinor, usageCount, tryRate);
  }, [monthlyMinor, usageCount, tryRate]);

  const trackable = status === "ACTIVE" || status === "TRIAL";

  return (
    <div
      className={
        compact
          ? "flex flex-col gap-2 sm:items-end"
          : "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <CostPerUse
        result={result}
        basis={basis}
        free={status === "TRIAL"}
        missingRate={monthlyMinor === null}
      />
      {trackable ? (
        <CheckInButton
          subscriptionId={subscriptionId}
          checkedInToday={localCheckedToday}
          onOptimisticCheckIn={() => {
            if (localCheckedToday) {
              return;
            }
            setLocalCheckedToday(true);
            setLocalCount((count) => count + 1);
          }}
          onRevert={() => {
            setLocalCheckedToday(checkedInToday);
            setLocalCount(checkInCount30);
          }}
        />
      ) : null}
    </div>
  );
}
