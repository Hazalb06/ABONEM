"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useT } from "@/components/i18n-provider";

type GoogleSignInButtonProps = {
  enabled: boolean;
  callbackURL: string;
};

export function GoogleSignInButton({
  enabled,
  callbackURL,
}: GoogleSignInButtonProps) {
  const t = useT();
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={pending}
      onClick={async () => {
        if (!enabled) {
          toast.error(t("Google ile giriş henüz ayarlanmadı."));
          return;
        }

        setPending(true);
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL,
        });
        if (error) {
          toast.error(t("Google ile giriş yapılamadı. Lütfen tekrar dene."));
          setPending(false);
        }
      }}
    >
      {pending ? t("Google'a yönlendiriliyor…") : t("Google ile devam et")}
    </Button>
  );
}
