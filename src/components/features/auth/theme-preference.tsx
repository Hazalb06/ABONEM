"use client";

import { useTheme } from "next-themes";

import { Label } from "@/components/ui/label";

export function ThemePreference() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="tema">Tema</Label>
      <select
        id="tema"
        value={theme ?? "system"}
        className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">Sistem</option>
        <option value="light">Açık</option>
        <option value="dark">Koyu</option>
      </select>
    </div>
  );
}
