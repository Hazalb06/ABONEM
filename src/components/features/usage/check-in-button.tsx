"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { checkInToday } from "@/server/actions/usage";
import { useT } from "@/components/i18n-provider";

type CheckInButtonProps = {
  subscriptionId: string;
  checkedInToday: boolean;
  disabled?: boolean;
  onOptimisticCheckIn?: () => void;
  onRevert?: () => void;
};

export function CheckInButton({
  subscriptionId,
  checkedInToday,
  disabled = false,
  onOptimisticCheckIn,
  onRevert,
}: CheckInButtonProps) {
  const t = useT();
  const router = useRouter();
  const [checked, setChecked] = useState(checkedInToday);
  const [pending, setPending] = useState(false);

  async function handleClick() {
    if (checked || pending || disabled) {
      return;
    }

    setChecked(true);
    setPending(true);
    onOptimisticCheckIn?.();

    const result = await checkInToday({ subscriptionId });
    setPending(false);

    if (result.error) {
      setChecked(false);
      onRevert?.();
      toast.error(t(result.error));
      return;
    }

    toast.success(t(result.success ?? t("Kullanım kaydedildi.")));
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant={checked ? "secondary" : "outline"}
      disabled={disabled || pending || checked}
      aria-pressed={checked}
      onClick={() => void handleClick()}
    >
      {checked ? t("Bugün kullanıldı") : t("Bugün kullandım ✓")}
    </Button>
  );
}
