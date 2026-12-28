"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { clearPanelCache, clearPushSubscription } from "@/lib/pwa-client";
import { useT } from "@/components/i18n-provider";

export function SignOutButton() {
  const t = useT();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await clearPushSubscription();
        await clearPanelCache();
        await authClient.signOut();
        router.push("/giris");
        router.refresh();
      }}
    >
      {pending ? t("Çıkış yapılıyor…") : t("Çıkış yap")}
    </Button>
  );
}
