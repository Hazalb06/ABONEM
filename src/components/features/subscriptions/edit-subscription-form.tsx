"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  SubscriptionFields,
  type SubscriptionDetailsValue,
} from "@/components/features/subscriptions/subscription-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NAME_MAX_LENGTH,
  formatPriceInput,
  parsePriceInput,
} from "@/lib/subscription";
import { updateSubscription } from "@/server/actions/subscription";

type EditSubscriptionFormProps = {
  id: string;
  serviceId: string | null;
  customName: string | null;
  planName: string;
  priceMinor: number;
  currency: "TRY" | "USD" | "EUR";
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  startDate: string;
  nextRenewalDate: string;
  autoRenew: boolean;
  paymentLabel: string;
  isTrial: boolean;
  trialEndsAt: string;
};

export function EditSubscriptionForm(props: EditSubscriptionFormProps) {
  const router = useRouter();
  const [customName, setCustomName] = useState(props.customName ?? "");
  const [details, setDetails] = useState<SubscriptionDetailsValue>({
    startDate: props.startDate,
    nextRenewalDate: props.nextRenewalDate,
    billingCycle: props.billingCycle,
    currency: props.currency,
    paymentLabel: props.paymentLabel || "Kredi kartı",
    autoRenew: props.autoRenew,
    isTrial: props.isTrial,
    trialEndsAt: props.trialEndsAt,
    priceInput: formatPriceInput(props.priceMinor),
    planName: props.planName,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    const priceMinor = parsePriceInput(details.priceInput);
    if (priceMinor === null) {
      setError("Tutarı 229,99 gibi yaz.");
      return;
    }

    if (!props.serviceId && customName.trim().length > NAME_MAX_LENGTH) {
      setError("Ad en fazla 100 karakter olabilir.");
      return;
    }

    setPending(true);
    setError(null);

    const result = await updateSubscription(props.id, {
      serviceId: props.serviceId,
      customName: props.serviceId ? null : customName.trim(),
      planName: details.planName.trim(),
      priceMinor,
      currency: details.currency,
      billingCycle: details.billingCycle,
      startDate: details.startDate,
      nextRenewalDate: details.nextRenewalDate,
      autoRenew: details.autoRenew,
      paymentLabel: details.paymentLabel,
      isTrial: details.isTrial,
      trialEndsAt: details.trialEndsAt,
    });

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    toast.success(result.success ?? "Abonelik güncellendi.");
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
        <div className="flex flex-col gap-2">
          <Label htmlFor="duzenle-ad">Abonelik adı</Label>
          <Input
            id="duzenle-ad"
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
          />
        </div>
      ) : null}
      <SubscriptionFields value={details} onChange={setDetails} showPlanPrice />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
      </Button>
    </form>
  );
}
