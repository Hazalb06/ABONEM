import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { BaseCurrencyProvider } from "@/components/base-currency-provider";
import { PageFallback } from "@/components/features/page-fallback";
import { AppShell } from "@/components/features/shell/app-shell";
import { getUserFxRates } from "@/server/queries/fx";
import { getNotificationInbox } from "@/server/queries/notifications";
import { getUserSettings } from "@/server/queries/settings";
import { requireUser } from "@/server/session";

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const [settings, inbox, rates] = await Promise.all([
    getUserSettings(user.id),
    getNotificationInbox(user.id),
    getUserFxRates(user.id),
  ]);

  if (!settings) {
    redirect("/karsilama");
  }

  return (
    <BaseCurrencyProvider
      currency={rates.base}
      tryRate={rates.base === "TRY" ? "1" : (rates[rates.base] ?? null)}
    >
      <AppShell unreadCount={inbox.unreadCount} notifications={inbox.items}>
        {children}
      </AppShell>
    </BaseCurrencyProvider>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
