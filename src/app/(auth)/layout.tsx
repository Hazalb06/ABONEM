import type { ReactNode } from "react";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/features/brand-mark";
import { LanguageSelect } from "@/components/features/language-select";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between px-4">
        <Link
          href="/"
          className="focus-visible:ring-ring text-lg font-semibold focus-visible:ring-3 focus-visible:outline-none"
        >
          <BrandMark />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSelect />
          <ThemeToggle />
        </div>
      </header>
      <main
        id="icerik"
        className="flex flex-1 items-stretch justify-center px-0 py-0 sm:items-center sm:px-4 sm:py-8"
      >
        {children}
      </main>
    </div>
  );
}
