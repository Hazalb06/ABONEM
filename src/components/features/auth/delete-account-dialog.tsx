"use client";

import { useActionState, useState } from "react";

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
import { deleteAccount, type ProfileState } from "@/server/actions/profile";
import { useT } from "@/components/i18n-provider";

const initialState: ProfileState = {};

export function DeleteAccountDialog({ email }: { email: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteAccount, initialState);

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
      </DialogContent>
    </Dialog>
  );
}
