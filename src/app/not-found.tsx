import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="icerik"
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-4 px-4 py-16"
    >
      <h1 className="text-2xl font-semibold">Sayfa bulunamadı</h1>
      <p className="text-sm text-muted-foreground">
        Aradığın sayfa burada yok.
      </p>
      <div>
        <Link href="/" className={buttonVariants()}>
          Ana sayfaya dön
        </Link>
      </div>
    </main>
  );
}
