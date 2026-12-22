"use client";

import { useMemo, useState } from "react";

import { CheckInButton } from "@/components/features/usage/check-in-button";
import { CostPerUse } from "@/components/features/usage/cost-per-use";
import {
  costPerUse,
  monthlyUsageCount,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";

type SubscriptionUsagePanelProps = {
  subscriptionId: string;
  status: UsageStatus;
  monthlyMinor: number | null;
  checkInCount30: number;
  hasAnyCheckIn: boolean;
  frequency: UsageFrequencyValue | null;
  checkedInToday: boolean;
  compact?: boolean;
};

export function SubscriptionUsagePanel({
  subscriptionId,
  status,
  monthlyMinor,
  checkInCount30,
  hasAnyCheckIn,
  frequency,
  checkedInToday,
  compact = false,
}: SubscriptionUsagePanelProps) {
  const [localCount, setLocalCount] = useState(checkInCount30);
  const [localHasCheckIn, setLocalHasCheckIn] = useState(hasAnyCheckIn);
  const [localCheckedToday, setLocalCheckedToday] = useState(checkedInToday);

  const usageCount = monthlyUsageCount({
    checkInCount30: localCount,
    hasAnyCheckIn: localHasCheckIn,
    frequency,
  });

  const result = useMemo(() => {
    if (monthlyMinor === null) {
      return null;
    }
    return costPerUse(monthlyMinor, usageCount);
  }, [monthlyMinor, usageCount]);

  const trackable = status === "ACTIVE" || status === "TRIAL";

  return (
    <div
      className={
        compact
          ? "flex flex-col gap-2 sm:items-end"
          : "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <CostPerUse result={result} missingRate={monthlyMinor === null} />
      {trackable ? (
        <CheckInButton
          subscriptionId={subscriptionId}
          checkedInToday={localCheckedToday}
          onOptimisticCheckIn={() => {
            if (localCheckedToday) {
              return;
            }
            setLocalCheckedToday(true);
            setLocalHasCheckIn(true);
            setLocalCount((count) => (localHasCheckIn ? count + 1 : 1));
          }}
          onRevert={() => {
            setLocalCheckedToday(checkedInToday);
            setLocalHasCheckIn(hasAnyCheckIn);
            setLocalCount(checkInCount30);
          }}
        />
      ) : null}
    </div>
  );
}
