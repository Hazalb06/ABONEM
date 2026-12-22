import type { ReactNode } from "react";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-14 items-center justify-between px-4">
        <Link
          href="/"
          className="text-lg font-semibold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        >
          Abonem
        </Link>
        <ThemeToggle />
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
