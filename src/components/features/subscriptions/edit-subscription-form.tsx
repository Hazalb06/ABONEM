"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  SubscriptionFields,
  type SubscriptionDetailsValue,
} from "@/components/features/subscriptions/subscription-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CurrencyCode } from "@/lib/calc";
import {
  NAME_MAX_LENGTH,
  formatPriceInput,
  parsePriceInput,
} from "@/lib/subscription";
import { updateSubscription } from "@/server/actions/subscription";
import type { CatalogCategory } from "@/server/queries/catalog";
import { useT } from "@/components/i18n-provider";

type EditSubscriptionFormProps = {
  id: string;
  serviceId: string | null;
  categoryId: string | null;
  categories: CatalogCategory[];
  customName: string | null;
  planName: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  startDate: string;
  nextRenewalDate: string;
  autoRenew: boolean;
  paymentLabel: string;
  paymentCardId: string;
  cards: { id: string; name: string }[];
  notes: string;
  isTrial: boolean;
  trialEndsAt: string;
  amountKind: "FIXED" | "VARIABLE";
  isMandatory: boolean;
  installmentCount: number | null;
  installmentPaid: number;
};

export function EditSubscriptionForm(props: EditSubscriptionFormProps) {
  const t = useT();
  const router = useRouter();

  // Listeden "Düzenle" ile gelince sayfa geç yüklense de forma iner.
  useEffect(() => {
    if (window.location.hash === "#duzenle") {
      document.getElementById("duzenle")?.scrollIntoView();
    }
  }, []);

  const [customName, setCustomName] = useState(props.customName ?? "");
  const [categoryId, setCategoryId] = useState(
    props.categoryId ??
      props.categories.find((item) => item.slug === "diger")?.id ??
      props.categories[0]?.id ??
      "",
  );
  const [details, setDetails] = useState<SubscriptionDetailsValue>({
    startDate: props.startDate,
    nextRenewalDate: props.nextRenewalDate,
    billingCycle: props.billingCycle,
    currency: props.currency,
    paymentLabel: props.paymentLabel || t("Kredi kartı"),
    paymentCardId: props.paymentCardId,
    notes: props.notes,
    autoRenew: props.autoRenew,
    isTrial: props.isTrial,
    trialEndsAt: props.trialEndsAt,
    priceInput: formatPriceInput(props.priceMinor),
    planName: props.planName,
    amountKind: props.amountKind,
    isMandatory: props.isMandatory,
    installmentEnabled: props.installmentCount !== null,
    installmentCount: String(props.installmentCount ?? 12),
    installmentCurrent: String((props.installmentPaid ?? 0) + 1),
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    const priceMinor = parsePriceInput(details.priceInput);
    if (priceMinor === null) {
      setError(t("Tutarı 229,99 gibi yaz."));
      return;
    }

    if (!props.serviceId && customName.trim().length > NAME_MAX_LENGTH) {
      setError(t("Ad en fazla 100 karakter olabilir."));
      return;
    }

    setPending(true);
    setError(null);

    const result = await updateSubscription(props.id, {
      serviceId: props.serviceId,
      customName: props.serviceId ? null : customName.trim(),
      categoryId: props.serviceId ? null : categoryId,
      planName: details.planName.trim(),
      priceMinor,
      currency: details.currency,
      billingCycle: details.billingCycle,
      startDate: details.startDate,
      nextRenewalDate: details.nextRenewalDate,
      autoRenew: details.autoRenew,
      paymentLabel: details.paymentLabel,
      paymentCardId: details.paymentCardId || null,
      notes: details.notes,
      isTrial: details.isTrial,
      trialEndsAt: details.trialEndsAt,
      amountKind: details.amountKind,
      isMandatory: details.isMandatory,
      installmentCount: details.installmentEnabled
        ? Number(details.installmentCount)
        : null,
      installmentCurrent: details.installmentEnabled
        ? Number(details.installmentCurrent)
        : undefined,
    });

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    toast.success(t(result.success ?? t("Abonelik güncellendi.")));
    router.refresh();
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {!props.serviceId ? (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor="duzenle-ad">{t("Abonelik adı")}</Label>
            <Input
              id="duzenle-ad"
              value={customName}
              onChange={(event) => setCustomName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="duzenle-kategori">{t("Kategori")}</Label>
            <select
              id="duzenle-kategori"
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              {props.categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(item.name)}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : null}
      <SubscriptionFields
        value={details}
        onChange={setDetails}
        showPlanPrice
        cards={props.cards}
      />
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {t(error)}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : t("Değişiklikleri kaydet")}
      </Button>
    </form>
  );
}
