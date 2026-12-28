"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CARD_NAME_MAX_LENGTH } from "@/lib/card";
import { createCard, updateCard } from "@/server/actions/card";
import { useT } from "@/components/i18n-provider";

type CardFormProps = {
  id?: string;
  name?: string;
  expiryMonth?: string;
};

export function CardForm({ id, name = "", expiryMonth = "" }: CardFormProps) {
  const t = useT();
  const router = useRouter();
  const [cardName, setCardName] = useState(name);
  const [expiry, setExpiry] = useState(expiryMonth);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    const payload = { name: cardName, expiryMonth: expiry };
    const result = id
      ? await updateCard(id, payload)
      : await createCard(payload);
    setPending(false);

    if (result.error) {
      setError(t(result.error));
      return;
    }

    toast.success(t(result.success ?? t("Kart kaydedildi.")));
    if (!id) {
      setCardName("");
      setExpiry("");
    }
    router.refresh();
    if (result.id) {
      router.push(`/kartlar/${result.id}`);
    }
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="kart-adi">{t("Kart adı")}</Label>
        <Input
          id="kart-adi"
          value={cardName}
          maxLength={CARD_NAME_MAX_LENGTH}
          onChange={(event) => setCardName(event.target.value)}
          placeholder={t("Örneğin: Maaş kartım")}
        />
        <p className="text-muted-foreground text-sm">
          {t("Kart numarası, IBAN veya CVV yazma. Yalnızca karta verdiğin adı kullan.")}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="kart-son-kullanma">{t("Son kullanma ayı")}</Label>
        <Input
          id="kart-son-kullanma"
          type="month"
          value={expiry}
          onChange={(event) => setExpiry(event.target.value)}
        />
      </div>
      {error ? (
        <p className="text-danger text-sm" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : id ? t("Kartı güncelle") : t("Kart ekle")}
      </Button>
    </form>
  );
}
