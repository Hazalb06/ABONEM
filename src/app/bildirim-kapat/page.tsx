import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { disableNotificationsByToken } from "@/server/unsubscribe";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Bildirimleri kapat") };
}

async function UnsubscribeContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const t = await getT();
  const params = await searchParams;
  const token = params.token?.trim() ?? "";
  const ok =
    token.length > 0 ? await disableNotificationsByToken(token) : false;

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col justify-center gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold">{t("Bildirimleri kapat")}</h1>
      {ok ? (
        <p className="text-muted-foreground text-sm text-pretty">
          {t(
            "Yenileme hatırlatmaların kapatıldı. İstersen profilinden yeniden açabilirsin.",
          )}
        </p>
      ) : (
        <p className="text-muted-foreground text-sm text-pretty">
          {t(
            "Bu bağlantı geçersiz veya süresi dolmuş. Bildirimlerini profilinden yönetebilirsin.",
          )}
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
