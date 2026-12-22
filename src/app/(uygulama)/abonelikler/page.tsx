import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RepeatIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Abonelikler",
};

async function SubscriptionsContent() {
  await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Abonelikler"
        description="Eklediğin servisler bu listede toplanacak."
      />
      <EmptyState
        icon={<RepeatIcon className="size-8" />}
        title="Liste boş"
        description="Bir servis seçip planını kaydettiğinde kartı burada görürsün."
        action={
          <Link href="/abonelikler/ekle" className={buttonVariants()}>
            Abonelik ekle
          </Link>
        }
      />
    </div>
  );
}

export default function SubscriptionsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubscriptionsContent />
    </Suspense>
  );
}
