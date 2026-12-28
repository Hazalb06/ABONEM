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
import {
  GIFT_DURATION_LABELS,
  GIFT_DURATIONS,
} from "@/lib/admin-gift";
import {
  grantGiftPremium,
  revokeGiftPremium,
  type AdminGiftState,
} from "@/server/actions/admin-gift";
import { useT } from "@/components/i18n-provider";

const initialState: AdminGiftState = {};

export function GiftGrantForm({
  email,
  paidLocked,
}: {
  email: string;
  paidLocked: boolean;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(
    async (prev: AdminGiftState, formData: FormData) => {
      const next = await grantGiftPremium(prev, formData);
      if (next.success) {
        toast.success(t(next.success));
      }
      if (next.error) {
        toast.error(t(next.error));
      }
      return next;
    },
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="email" value={email} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="hediye-sure">{t("Süre")}</Label>
        <select
          id="hediye-sure"
          name="duration"
          defaultValue="MONTH_1"
          className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
        >
          {GIFT_DURATIONS.map((duration) => (
            <option key={duration} value={duration}>
              {t(GIFT_DURATION_LABELS[duration])}
            </option>
          ))}
        </select>
      </div>
      {paidLocked ? (
        <p className="text-muted-foreground text-sm text-pretty">
          {t(
            "Ödemeli Premium'da yalnızca süre uzar. Ödeme bilgisi değişmez, geri alma kapalıdır.",
          )}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : t("Premium ver")}
      </Button>
      {state.error ? (
        <p role="alert" className="text-danger text-sm">
          {t(state.error)}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-success text-sm">
          {t(state.success)}
        </p>
      ) : null}
    </form>
  );
}

export function GiftRevokeDialog({ email }: { email: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    async (prev: AdminGiftState, formData: FormData) => {
      const next = await revokeGiftPremium(prev, formData);
      if (next.success) {
        toast.success(t(next.success));
        setOpen(false);
      }
      if (next.error) {
        toast.error(t(next.error));
      }
      return next;
    },
    initialState,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="destructive" />}>
        {t("Geri al")}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Hediye Premium'u geri al")}</DialogTitle>
          <DialogDescription>
            {t(
              "Bu kullanıcının hediye Premium'u kapanır. Ödemeli Premium geri alınamaz.",
            )}
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="email" value={email} />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {t("Vazgeç")}
            </Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? t("Kaydediliyor…") : t("Geri al")}
            </Button>
          </DialogFooter>
        </form>
        {state.error ? (
          <p role="alert" className="text-danger text-sm">
            {t(state.error)}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function GiftLookupForm({ defaultEmail }: { defaultEmail: string }) {
  const t = useT();
  return (
    <form
      method="get"
      action="/yonetim/premium"
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Label htmlFor="hediye-eposta">{t("Kayıtlı e-posta")}</Label>
        <Input
          id="hediye-eposta"
          name="eposta"
          type="email"
          autoComplete="off"
          defaultValue={defaultEmail}
          maxLength={254}
          required
        />
      </div>
      <Button type="submit">{t("Kullanıcıyı bul")}</Button>
    </form>
  );
}
