import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getT } from "@/server/i18n";

export default async function NotFound() {
  const t = await getT();
  return (
    <main
      id="icerik"
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-4 px-4 py-16"
    >
      <h1 className="text-2xl font-semibold">{t("Sayfa bulunamadı")}</h1>
      <p className="text-muted-foreground text-sm">
        {t("Aradığın sayfa burada yok.")}
      </p>
      <div>
        <Link href="/" className={buttonVariants()}>
          {t("Ana sayfaya dön")}
        </Link>
      </div>
    </main>
  );
}
