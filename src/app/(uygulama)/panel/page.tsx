import type { Metadata } from "next";
import Link from "next/link";
import { WalletIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageHeader } from "@/components/features/page-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Panel",
};

export default function PanelPage() {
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
