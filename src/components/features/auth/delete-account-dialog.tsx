"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { clearPanelCache, clearPushSubscription } from "@/lib/pwa-client";
import { deleteAccount, type ProfileState } from "@/server/actions/profile";
import { useT } from "@/components/i18n-provider";

const initialState: ProfileState = {};

export function DeleteAccountDialog({
  email,
  hasPassword,
  sessionFresh,
  googleEnabled,
}: {
  email: string;
  hasPassword: boolean;
  sessionFresh: boolean;
  googleEnabled: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [reauthPending, setReauthPending] = useState(false);
  const [state, action, pending] = useActionState(
    async (prev: ProfileState, formData: FormData) => {
      // Cihaz kaydı hesapla birlikte silinir; yanlış şifrede bildirim kapanmaz.
      await clearPanelCache();
      return deleteAccount(prev, formData);
    },
    initialState,
  );
  const needsGoogleReauth = !hasPassword && !sessionFresh;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="destructive" />}>
        {t("Hesabı sil")}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Hesabı sil")}</DialogTitle>
          <DialogDescription>
            {t(
              "Bu işlem geri alınamaz. Aboneliklerin ve ayarların da silinir. Onaylamak için e-posta adresini yaz.",
            )}
          </DialogDescription>
        </DialogHeader>
        {needsGoogleReauth ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-pretty">
              {t("Hesabı silmek için Google ile yeniden giriş yap.")}
            </p>
            <DialogFooter>
              <Button
                type="button"
                disabled={reauthPending}
                onClick={async () => {
                  if (!googleEnabled) {
                    toast.error(t("Google ile giriş henüz ayarlanmadı."));
                    return;
                  }
                  setReauthPending(true);
                  await clearPushSubscription();
                  await clearPanelCache();
                  await authClient.signOut();
                  const { error } = await authClient.signIn.social({
                    provider: "google",
                    callbackURL: "/profil",
                  });
                  if (error) {
                    toast.error(
                      t("Google ile giriş yapılamadı. Lütfen tekrar dene."),
                    );
                    setReauthPending(false);
                  }
                }}
              >
                {reauthPending
                  ? t("Google'a yönlendiriliyor…")
                  : t("Google ile yeniden giriş yap")}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form action={action} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="sil-eposta">{t("E-posta adresin")}</Label>
              <Input
                id="sil-eposta"
                name="confirmEmail"
                type="email"
                autoComplete="off"
                placeholder={email}
              />
            </div>
            {hasPassword ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="sil-sifre">{t("Şifre")}</Label>
                <Input
                  id="sil-sifre"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                />
              </div>
            ) : null}
            {state.error ? (
              <p role="alert" className="text-danger text-sm">
                {t(state.error)}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="submit" variant="destructive" disabled={pending}>
                {pending ? t("Siliniyor…") : t("Hesabımı kalıcı sil")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
