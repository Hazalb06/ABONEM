export type WatchcatAskItem = {
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
  isMandatory: boolean;
};

/** Kira, fatura ve dondurulmuş kayıtlar için aylık soru sorulmaz. */
export function shouldAskMonthlyUsage(item: WatchcatAskItem): boolean {
  if (item.isMandatory) {
    return false;
  }
  return item.status === "ACTIVE" || item.status === "TRIAL";
}

export function wastedMinorForAnswer(input: {
  opened: boolean;
  monthlyCostMinor: number | null;
}): number {
  if (input.opened) {
    return 0;
  }
  if (
    input.monthlyCostMinor === null ||
    !Number.isInteger(input.monthlyCostMinor) ||
    input.monthlyCostMinor <= 0
  ) {
    return 0;
  }
  return input.monthlyCostMinor;
}

export function monthStartUtcFromKey(monthKey: string): Date | null {
  const match = monthKey.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (!match) {
    return null;
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
}
