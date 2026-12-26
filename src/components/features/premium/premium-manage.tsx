"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";
import { cancelPremiumAtPeriodEnd } from "@/server/actions/premium";

export function PremiumManage({
  premiumActive,
  trial,
  periodEndLabel,
  cancelAtPeriodEnd,
}: {
  premiumActive: boolean;
  trial: boolean;
  periodEndLabel: string | null;
  cancelAtPeriodEnd: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function cancel() {
    setPending(true);
    const result = await cancelPremiumAtPeriodEnd();
    setPending(false);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(result.success ?? "Premium iptali kaydedildi."));
    router.refresh();
  }

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">{t("Premium'u yönet")}</h2>
        {premiumActive ? <Badge>{t("Premium")}</Badge> : null}
      </div>
      {premiumActive ? (
        <>
          <p className="text-sm">
            {trial ? t("Premium denemen açık.") : t("Premium üyeliğin açık.")}
          </p>
          {periodEndLabel ? (
            <p className="text-muted-foreground text-sm">
              {t("Bitiş tarihi")}: {periodEndLabel}
            </p>
          ) : null}
          {cancelAtPeriodEnd ? (
            <p className="text-warning text-sm">
              {t("Dönem sonunda ücretsiz plana dönersin.")}
            </p>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void cancel()}
            >
              {pending ? t("Kaydediliyor…") : t("Dönem sonunda iptal et")}
            </Button>
          )}
        </>
      ) : (
        <p className="text-muted-foreground text-sm">
          {t("Şu an ücretsiz plandasın.")}
        </p>
      )}
      <Link href="/premium" className={buttonVariants({ variant: "outline" })}>
        {t("Premium sayfası")}
      </Link>
    </section>
  );
}
