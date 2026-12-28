export const EXPORT_FORBIDDEN_KEYS = [
  "password",
  "token",
  "accessToken",
  "refreshToken",
  "idToken",
  "session",
  "sessions",
  "accounts",
  "secret",
  "p256dh",
  "auth",
  "endpoint",
] as const;

export type ExportSubscription = {
  id: string;
  name: string;
  planName: string;
  priceMinor: number;
  currency: string;
  billingCycle: string;
  status: string;
  startDate: string;
  nextRenewalDate: string;
  category: string | null;
  notes: string | null;
  paymentLabel: string | null;
  isShared: boolean;
};

type OtherRecords = {
  usageEstimates?: unknown[];
  priceHistory?: unknown[];
  sharedMembers?: unknown[];
  plan?: unknown;
  payments?: unknown[];
  insights?: unknown[];
  pushSubscriptions?: unknown[];
};

export type UserDataExport = {
  exportedAt: string;
  profile: {
    name: string;
    email: string;
  };
  settings: {
    defaultCurrency: string;
    monthlyBudgetMinor: number | null;
    isStudent: boolean;
    countOwnShareOnly: boolean;
    locale: string;
    notifyRenewals?: boolean;
    notifyPriceChanges?: boolean;
    notifyEmail?: boolean;
    reminderDaysBefore?: number;
  } | null;
  subscriptions: ExportSubscription[];
  usageLogs: Array<{ subscriptionId: string; usedAt: string }>;
  notifications: Array<{
    type: string;
    title: string;
    body?: string | null;
    readAt?: string | null;
    createdAt: string;
  }>;
} & OtherRecords;

export function collectExportKeys(
  value: unknown,
  keys = new Set<string>(),
): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectExportKeys(item, keys);
    }
    return keys;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      keys.add(key);
      collectExportKeys(nested, keys);
    }
  }
  return keys;
}

export function exportContainsForbiddenSecrets(payload: unknown): boolean {
  const keys = collectExportKeys(payload);
  return EXPORT_FORBIDDEN_KEYS.some((key) => keys.has(key));
}

export function exportContainsForeignUser(
  payload: UserDataExport,
  ownerEmail: string,
): boolean {
  if (payload.profile.email !== ownerEmail) {
    return true;
  }
  const text = JSON.stringify(payload).toLowerCase();
  return text.includes("userid") || text.includes('"user":');
}

export function buildUserDataExport(
  input: {
    exportedAt: string;
    name: string;
    email: string;
    settings: UserDataExport["settings"];
    subscriptions: ExportSubscription[];
    usageLogs: UserDataExport["usageLogs"];
    notifications: UserDataExport["notifications"];
  } & OtherRecords,
): UserDataExport {
  return {
    exportedAt: input.exportedAt,
    profile: {
      name: input.name,
      email: input.email,
    },
    settings: input.settings,
    subscriptions: input.subscriptions,
    usageLogs: input.usageLogs,
    notifications: input.notifications,
    usageEstimates: input.usageEstimates ?? [],
    priceHistory: input.priceHistory ?? [],
    sharedMembers: input.sharedMembers ?? [],
    plan: input.plan ?? null,
    payments: input.payments ?? [],
    insights: input.insights ?? [],
    pushSubscriptions: input.pushSubscriptions ?? [],
  };
}
