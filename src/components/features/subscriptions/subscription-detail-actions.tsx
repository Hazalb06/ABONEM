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
import {
  deleteSubscription,
  setStatus,
} from "@/server/actions/subscription";

type SubscriptionDetailActionsProps = {
  id: string;
  status: "ACTIVE" | "TRIAL" | "PAUSED" | "CANCELLED";
};

export function SubscriptionDetailActions({
  id,
  status,
}: SubscriptionDetailActionsProps) {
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
      toast.error(result.error);
      return;
    }
    toast.success(success);
    router.refresh();
  }

  function requestDelete() {
    setConfirmOpen(false);
    let cancelled = false;
    toast("Abonelik silinecek.", {
      duration: 5000,
      action: {
        label: "Geri al",
        onClick: () => {
          cancelled = true;
          toast.success("Silme geri alındı.");
          router.push(`/abonelikler/${id}`);
        },
      },
    });
    window.setTimeout(() => {
      if (!cancelled) {
        void finalizeDelete();
      }
    }, 5000);
    router.push("/abonelikler");
  }

  async function finalizeDelete() {
    if (pending) {
      return;
    }
    setPending(true);
    const result = await deleteSubscription(id);
    setPending(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href="#duzenle" className={buttonVariants()}>
        Düzenle
      </a>
      {current === "PAUSED" ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => void changeStatus("ACTIVE", "Abonelik devam ediyor.")}
        >
          Devam ettir
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => void changeStatus("PAUSED", "Abonelik durduruldu.")}
        >
          Durdur
        </Button>
      )}
      {current !== "CANCELLED" ? (
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            void changeStatus("CANCELLED", "Abonelik iptal edildi olarak işaretlendi.")
          }
        >
          İptal edildi olarak işaretle
        </Button>
      ) : null}
      <Button
        type="button"
        variant="destructive"
        onClick={() => setConfirmOpen(true)}
      >
        Sil
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aboneliği sil</DialogTitle>
            <DialogDescription>
              Bu kaydı silmek istediğine emin misin? 5 saniye içinde geri
              alabilirsin.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
            >
              Vazgeç
            </Button>
            <Button type="button" variant="destructive" onClick={requestDelete}>
              Sil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
