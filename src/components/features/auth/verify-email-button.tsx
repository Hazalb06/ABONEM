"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useT } from "@/components/i18n-provider";

export function VerifyEmailButton({ email }: { email: string }) {
  const t = useT();
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        const { error } = await authClient.sendVerificationEmail({
          email,
          callbackURL: "/profil",
        });
        setPending(false);
        if (error) {
          toast.error(t("Doğrulama e-postası gönderilemedi. Lütfen tekrar dene."));
          return;
        }
        toast.success(t("Doğrulama e-postası gönderildi. Gelen kutunu kontrol et."));
      }}
    >
      {pending ? t("Doğrulama e-postası gönderiliyor…") : t("E-postamı doğrula")}
    </Button>
  );
}
