import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { disableNotificationsByToken } from "@/server/unsubscribe";

export const metadata: Metadata = {
  title: "Bildirimleri kapat",
};

async function UnsubscribeContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params.token?.trim() ?? "";
  const ok = token.length > 0 ? await disableNotificationsByToken(token) : false;

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col justify-center gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold">Bildirimleri kapat</h1>
      {ok ? (
        <p className="text-sm text-pretty text-muted-foreground">
          Yenileme hatırlatmaların kapatıldı. İstersen profilinden yeniden
          açabilirsin.
        </p>
      ) : (
        <p className="text-sm text-pretty text-muted-foreground">
          Bu bağlantı geçersiz veya süresi dolmuş. Bildirimlerini profilinden
          yönetebilirsin.
        </p>
      )}
    </main>
  );
}

export default function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <UnsubscribeContent searchParams={searchParams} />
    </Suspense>
  );
}
