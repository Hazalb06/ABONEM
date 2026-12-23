"use client";

import { useTheme } from "next-themes";

import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n-provider";

export function ThemePreference() {
  const t = useT();
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="tema">{t("Tema")}</Label>
      <select
        id="tema"
        value={theme ?? "system"}
        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">{t("Sistem")}</option>
        <option value="light">{t("Açık tema")}</option>
        <option value="dark">{t("Koyu tema")}</option>
      </select>
    </div>
  );
}
