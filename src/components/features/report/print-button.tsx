"use client";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";

export function PrintButton() {
  const t = useT();
  return (
    <Button
      type="button"
      variant="outline"
      className="print:hidden"
      onClick={() => window.print()}
    >
      {t("Yazdır veya PDF kaydet")}
    </Button>
  );
}
