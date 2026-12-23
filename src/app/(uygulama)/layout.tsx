import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { PageFallback } from "@/components/features/page-fallback";
import { AppShell } from "@/components/features/shell/app-shell";
import { getNotificationInbox } from "@/server/queries/notifications";
import { getUserSettings } from "@/server/queries/settings";
import { requireUser } from "@/server/session";

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const [settings, inbox] = await Promise.all([
    getUserSettings(user.id),
    getNotificationInbox(user.id),
  ]);

  if (!settings) {
    redirect("/karsilama");
  }

  return (
    <AppShell unreadCount={inbox.unreadCount} notifications={inbox.items}>
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
