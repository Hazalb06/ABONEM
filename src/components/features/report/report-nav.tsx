import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getT } from "@/server/i18n";

export async function ReportNav() {
  const t = await getT();
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Link
        href="/rapor"
        prefetch={false}
        className={buttonVariants({ variant: "outline" })}
      >
        {t("Aylık rapor")}
      </Link>
      <Link
        href="/rapor/senaryo"
        className={buttonVariants({ variant: "outline" })}
      >
        {t("Ne olurdu?")}
      </Link>
      <Link
        href="/rapor/asistan"
        className={buttonVariants({ variant: "outline" })}
      >
        {t("Abonem'e sor")}
      </Link>
      <Link
        href="/rapor/yil"
        className={buttonVariants({ variant: "outline" })}
      >
        {t("Yılın aboneliği")}
      </Link>
    </div>
  );
}
