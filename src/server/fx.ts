import "server-only";

import { prisma } from "@/server/db";
import { storeTcmbRates, type FxRefreshResult } from "@/server/fx-store";

export type { FxRefreshResult };

export function refreshExchangeRates(): Promise<FxRefreshResult> {
  return storeTcmbRates(prisma);
}
