import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { WalletIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Panel",
};

async function PanelContent() {
  await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bu ay"
        description="Abonelik ekleyince aylık toplam burada görünecek."
      />
      <EmptyState
        icon={<WalletIcon className="size-8" />}
        title="Henüz aboneliğin yok"
        description="İlk aboneliğini ekle. Aylık toplamın hemen burada belirir."
        action={
          <Link href="/abonelikler/ekle" className={buttonVariants()}>
            Abonelik ekle
          </Link>
        }
      />
    </div>
  );
}

export default function PanelPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PanelContent />
    </Suspense>
  );
}
