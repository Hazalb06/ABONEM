"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteSubscription, setStatus } from "@/server/actions/subscription";
import { useT } from "@/components/i18n-provider";

type SubscriptionDetailActionsProps = {
  id: string;
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
};

export function SubscriptionDetailActions({
  id,
  status,
}: SubscriptionDetailActionsProps) {
  const t = useT();
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function changeStatus(
    next: "ACTIVE" | "PAUSED" | "CANCELLED",
    success: string,
  ) {
    const previous = current;
    setCurrent(next);
    const result = await setStatus(id, next);
    if (result.error) {
      setCurrent(previous);
      toast.error(t(result.error));
      return;
    }
    toast.success(t(success));
    router.refresh();
  }

  // Silme hemen yapılır; sayfa yenilense de kaybolmaz.
  async function confirmDelete() {
    setPending(true);
    const result = await deleteSubscription(id);
    setPending(false);
    setConfirmOpen(false);

    if (result.error) {
      toast.error(t(result.error));
      return;
    }

    toast.success(t(result.success ?? t("Abonelik silindi.")));
    router.push("/abonelikler");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href="#duzenle" className={buttonVariants()}>
        {t("Düzenle")}
      </a>
      {current === "PAUSED" ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => void changeStatus("ACTIVE", "Abonelik devam ediyor.")}
        >
          {t("Devam ettir")}
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => void changeStatus("PAUSED", "Abonelik durduruldu.")}
        >
          {t("Durdur")}
        </Button>
      )}
      {current !== "CANCELLED" ? (
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            void changeStatus(
              "CANCELLED",
              t("Abonelik iptal edildi olarak işaretlendi."),
            )
          }
        >
          {t("İptal edildi olarak işaretle")}
        </Button>
      ) : null}
      <Button
        type="button"
        variant="destructive"
        onClick={() => setConfirmOpen(true)}
      >
        {t("Sil")}
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Aboneliği sil")}</DialogTitle>
            <DialogDescription>
              {t(
                "Bu kayıt, kullanım ve fiyat geçmişiyle birlikte silinir. Geri alınamaz.",
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
            >
              {t("Vazgeç")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() => void confirmDelete()}
            >
              {pending ? t("Siliniyor…") : t("Sil")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
