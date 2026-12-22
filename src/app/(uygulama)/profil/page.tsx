import type { Metadata } from "next";
import { UserIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageHeader } from "@/components/features/page-header";

export const metadata: Metadata = {
  title: "Profil",
};

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Profil"
        description="Hesap ve tema ayarların burada duracak."
      />
      <EmptyState
        icon={<UserIcon className="size-8" />}
        title="Hesap birazdan"
        description="Giriş açılınca adın ve tercihlerin bu sayfada görünecek."
      />
    </div>
  );
}
