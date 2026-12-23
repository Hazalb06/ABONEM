"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ServiceAvatar } from "@/components/features/service-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { submitWeeklySurvey } from "@/server/actions/usage";
import type { WeeklySurveyItem } from "@/server/queries/usage";
import { useT } from "@/components/i18n-provider";

type WeeklySurveyProps = {
  items: WeeklySurveyItem[];
};

export function WeeklySurvey({ items }: WeeklySurveyProps) {
  const t = useT();
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(
    items.filter((item) => item.usedThisWeek).map((item) => item.id),
  );
  const [pending, setPending] = useState(false);

  if (items.length === 0) {
    return null;
  }

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  async function handleSubmit() {
    setPending(true);
    const result = await submitWeeklySurvey({ subscriptionIds: selected });
    setPending(false);

    if (result.error) {
      toast.error(t(result.error));
      return;
    }

    toast.success(
      t(result.success ?? t("Bu haftaki kullanımların kaydedildi.")),
    );
    router.refresh();
  }

  return (
    <section
      aria-labelledby="haftalik-anket-baslik"
      className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1"
    >
      <div>
        <h2 id="haftalik-anket-baslik" className="text-lg font-semibold">
          {t("Bu hafta hangilerini kullandın?")}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm text-pretty">
          {t(
            "Tek ekranda işaretle. Bunu, her aboneliği tek tek açmadan kullanım kaydı tutmak için soruyoruz.",
          )}
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <li key={item.id}>
              <Button
                type="button"
                variant="outline"
                aria-pressed={checked}
                onClick={() => toggle(item.id)}
                className={cn(
                  "h-auto min-h-11 w-full justify-start gap-3 px-2 py-2 text-left whitespace-normal",
                  checked && "bg-primary/10 ring-primary ring-1",
                )}
              >
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <span className="min-w-0 flex-1 truncate font-medium">
                  {item.name}
                </span>
                <span className="text-muted-foreground text-sm">
                  {checked ? t("Kullandım") : t("Seç")}
                </span>
              </Button>
            </li>
          );
        })}
      </ul>
      <Button
        type="button"
        disabled={pending}
        onClick={() => void handleSubmit()}
      >
        {t("Bu haftayı kaydet")}
      </Button>
    </section>
  );
}
