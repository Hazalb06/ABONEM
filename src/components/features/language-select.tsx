"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LanguagesIcon } from "lucide-react";

import { useT } from "@/components/i18n-provider";
import { LOCALE_NAMES, LOCALES } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { setLocale } from "@/server/actions/locale";

export function LanguageSelect({ className }: { className?: string }) {
  const t = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label
      className={cn(
        "border-input focus-within:border-ring focus-within:ring-ring/50 inline-flex h-11 items-center gap-2 rounded-lg border px-2.5 text-sm focus-within:ring-3",
        className,
      )}
    >
      <LanguagesIcon className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{t("Dil")}</span>
      <select
        value={t.locale}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value;
          startTransition(async () => {
            await setLocale(next);
            router.refresh();
          });
        }}
        className="[&>option]:bg-popover [&>option]:text-popover-foreground h-full min-w-0 flex-1 bg-transparent outline-none"
      >
        {LOCALES.map((locale) => (
          <option key={locale} value={locale} lang={locale}>
            {LOCALE_NAMES[locale]}
          </option>
        ))}
      </select>
    </label>
  );
}
