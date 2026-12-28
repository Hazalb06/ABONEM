"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n-provider";

export function InviteCard({
  code,
  rewardedCount,
  appUrl,
}: {
  code: string;
  rewardedCount: number;
  appUrl: string;
}) {
  const t = useT();
  const link = `${appUrl.replace(/\/$/, "")}/kayit?davet=${code}`;
  const [copied, setCopied] = useState(false);

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Arkadaşını davet et")}</h2>
      <p className="text-muted-foreground text-sm text-pretty">
        {t(
          "Davet ettiğin kişi e-postasını doğrulayınca bir ay Premium kazanırsın. Aynı kişi bir kez sayılır.",
        )}
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="davet-link">{t("Davet bağlantın")}</Label>
        <Input id="davet-link" value={link} readOnly className="bg-muted" />
      </div>
      <Button
        type="button"
        variant="outline"
        className="min-h-11"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            toast.success(t("Davet bağlantısı kopyalandı."));
          } catch {
            toast.error(t("Bağlantı kopyalanamadı. Elle seçip kopyala."));
          }
        }}
      >
        {copied ? t("Kopyalandı") : t("Bağlantıyı kopyala")}
      </Button>
      <p className="text-sm">
        {t("Ödül kazanan davet: {adet}", { adet: String(rewardedCount) })}
      </p>
    </section>
  );
}
