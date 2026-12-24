"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useT } from "@/components/i18n-provider";
import {
  activateDemoPremium,
  startPremiumCheckout,
  startPremiumTrial,
} from "@/server/actions/premium";

export function PremiumCheckout({
  monthlyMinor,
  yearlyMinor,
  studentDiscount,
  trialUsed,
  premiumActive,
  paidPremiumActive,
  trialActive,
  demoMode,
  paymentsReady,
}: {
  monthlyMinor: number;
  yearlyMinor: number;
  studentDiscount: boolean;
  trialUsed: boolean;
  premiumActive: boolean;
  paidPremiumActive: boolean;
  trialActive: boolean;
  demoMode: boolean;
  paymentsReady: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  async function run(
    key: string,
    action: () => Promise<{ error?: string; success?: string }>,
  ) {
    setPending(key);
    const result = await action();
    setPending(null);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    if (result.success) {
      toast.success(t(result.success));
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {studentDiscount ? (
        <p className="text-success text-sm">
          {t("Doğrulanmış .edu.tr e-postanla öğrenci indirimi geçerli.")}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Aylık plan")}</CardTitle>
            <CardDescription>
              <MoneyText amountMinor={monthlyMinor} /> / {t("ay")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              className="w-full"
              disabled={pending !== null || paidPremiumActive || !paymentsReady}
              onClick={() =>
                void run("monthly", () => startPremiumCheckout("MONTHLY"))
              }
            >
              {pending === "monthly" ? t("Yönlendiriliyor…") : t("Aylık planı seç")}
            </Button>
          </CardContent>
        </Card>

        <Card className="ring-primary ring-2">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{t("Yıllık plan")}</CardTitle>
              <Badge>{t("Önerilen")}</Badge>
            </div>
            <CardDescription>
              <MoneyText amountMinor={yearlyMinor} /> / {t("yıl")}
            </CardDescription>
            <p className="text-muted-foreground text-sm">
              {t("Yıllık planda ayda daha az ödersin.")}
            </p>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              className="w-full"
              disabled={pending !== null || paidPremiumActive || !paymentsReady}
              onClick={() =>
                void run("yearly", () => startPremiumCheckout("YEARLY"))
              }
            >
              {pending === "yearly" ? t("Yönlendiriliyor…") : t("Yıllık planı seç")}
            </Button>
          </CardContent>
        </Card>
      </div>

      {!paymentsReady ? (
        <p className="text-muted-foreground text-sm">
          {t("Ödeme şu an açılamıyor. Daha sonra tekrar dene.")}
        </p>
      ) : (
        <p className="text-muted-foreground text-sm">
          {t("Ödeme iyzico sayfasında yapılır. Kart bilgisi Abonem'e gelmez.")}
        </p>
      )}

      {trialActive ? (
        <p className="text-muted-foreground text-sm">
          {t("Kalan deneme günlerin ücretli süreye eklenir.")}
        </p>
      ) : null}

      {paidPremiumActive ? (
        <p className="text-muted-foreground text-sm">
          {t("Ücretli Premium'un devam ediyor. İkinci ödeme başlatılamaz.")}
        </p>
      ) : null}

      {!premiumActive ? (
        <Card>
          <CardHeader>
            <CardTitle>{t("7 günlük deneme")}</CardTitle>
            <CardDescription>
              {t("Kart istemeden 7 gün Premium dene. Deneme bir kez kullanılır.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              disabled={pending !== null || trialUsed}
              onClick={() => void run("trial", startPremiumTrial)}
            >
              {trialUsed
                ? t("Deneme ikinci kez başlatılamaz.")
                : pending === "trial"
                  ? t("Başlatılıyor…")
                  : t("Denemeyi başlat")}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {demoMode ? (
        <Card>
          <CardHeader>
            <CardTitle>{t("Demo modu")}</CardTitle>
            <CardDescription>
              {t("Danışman sunumu için Premium'u test olarak açar.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="secondary"
              disabled={pending !== null}
              onClick={() => void run("demo", activateDemoPremium)}
            >
              {pending === "demo" ? t("Açılıyor…") : t("Premium'u test olarak aç")}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
