import type { ReactNode } from "react";
import Link from "next/link";
import { LockIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getT } from "@/server/i18n";

export async function PremiumLock({
  title,
  description,
  preview,
}: {
  title: string;
  description: string;
  preview?: ReactNode;
}) {
  const t = await getT();

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Badge>
          <LockIcon aria-hidden="true" />
          {t("Premium")}
        </Badge>
      </div>
      <p className="text-sm text-pretty">{t("Premium ile aç")}</p>
      <p className="text-muted-foreground text-sm text-pretty">{description}</p>
      {preview ? (
        <div
          aria-hidden="true"
          className="pointer-events-none rounded-lg opacity-60"
        >
          {preview}
        </div>
      ) : null}
      <Link href="/premium" className={buttonVariants()}>
        {t("Premium'a bak")}
      </Link>
    </section>
  );
}
