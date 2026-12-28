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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAUSE_NOTE_MAX_LENGTH } from "@/lib/card";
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
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseNote, setPauseNote] = useState("");
  const [resumeDate, setResumeDate] = useState("");
  const [pending, setPending] = useState(false);

  async function changeStatus(
    next: "ACTIVE" | "PAUSED" | "CANCELLED",
    success: string,
    pause?: { pauseNote: string; resumeDate: string },
  ) {
    const previous = current;
    setCurrent(next);
    const result = await setStatus(id, next, pause);
    if (result.error) {
      setCurrent(previous);
      toast.error(t(result.error));
      return;
    }
    toast.success(t(success));
    router.refresh();
  }

  async function confirmPause() {
    if (!resumeDate) {
      toast.error(t("Dönüş tarihini takvimden seç."));
      return;
    }
    setPauseOpen(false);
    await changeStatus("PAUSED", "Abonelik durduruldu.", {
      pauseNote,
      resumeDate,
    });
  }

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
          onClick={() => setPauseOpen(true)}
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

      <Dialog open={pauseOpen} onOpenChange={setPauseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Aboneliği dondur")}</DialogTitle>
            <DialogDescription>
              {t(
                "Dönüş tarihi gelince kendiliğinden başlamaz. Sana hatırlatırız.",
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="dondurma-notu">{t("Dondurma notu")}</Label>
              <textarea
                id="dondurma-notu"
                rows={3}
                maxLength={PAUSE_NOTE_MAX_LENGTH}
                value={pauseNote}
                onChange={(event) => setPauseNote(event.target.value)}
                placeholder={t("Örneğin: Yazın ara veriyorum")}
                className="border-input focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-lg border bg-transparent px-3 py-2 text-base outline-none focus-visible:ring-3"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="donus-tarihi">{t("Dönüş tarihi")}</Label>
              <Input
                id="donus-tarihi"
                type="date"
                value={resumeDate}
                onChange={(event) => setResumeDate(event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPauseOpen(false)}
            >
              {t("Vazgeç")}
            </Button>
            <Button type="button" onClick={() => void confirmPause()}>
              {t("Durdur")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
