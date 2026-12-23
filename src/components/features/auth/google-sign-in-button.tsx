"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type GoogleSignInButtonProps = {
  enabled: boolean;
  callbackURL: string;
};

export function GoogleSignInButton({
  enabled,
  callbackURL,
}: GoogleSignInButtonProps) {
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={pending}
      onClick={async () => {
        if (!enabled) {
          toast.error("Google ile giriş henüz ayarlanmadı.");
          return;
        }

        setPending(true);
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL,
        });
        if (error) {
          toast.error("Google ile giriş yapılamadı. Lütfen tekrar dene.");
          setPending(false);
        }
      }}
    >
      {pending ? "Google'a yönlendiriliyor…" : "Google ile devam et"}
    </Button>
  );
}
