"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteCard } from "@/server/actions/card";
import { useT } from "@/components/i18n-provider";

export function CardDeleteButton({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function confirmDelete() {
    setPending(true);
    const result = await deleteCard(id);
    setPending(false);
    setOpen(false);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(result.success ?? t("Kart silindi. Bağlı ödemeler duruyor.")));
    router.push("/kartlar");
    router.refresh();
  }

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        {t("Kartı sil")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Kartı sil")}</DialogTitle>
            <DialogDescription>
              {t(
                "Kart silinince abonelikler durur, yalnızca kart bağı kalkar.",
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("Vazgeç")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() => void confirmDelete()}
            >
              {pending ? t("Siliniyor…") : t("Kartı sil")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
