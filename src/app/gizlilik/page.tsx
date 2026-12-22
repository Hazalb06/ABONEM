import type { Metadata } from "next";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: "Gizlilik",
};

export default function PrivacyPage() {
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
      <main id="icerik" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-8">
        <h1 className="text-2xl font-semibold">Gizlilik politikası</h1>
        <p className="text-sm text-pretty text-muted-foreground">
          Abonem, abonelik takibi için gereken veriyi saklar. Verilerin
          reklam için satılmaz.
        </p>
        <h2 className="text-xl font-semibold">Çerezler</h2>
        <p className="text-sm text-pretty">
          Oturum çerezi httpOnly olur; tarayıcı betikleri bu çerezi okuyamaz.
          Giriş yaptığında oturumun güvenli şekilde tutulur.
        </p>
        <h2 className="text-xl font-semibold">Üçüncü taraflar</h2>
        <p className="text-sm text-pretty">
          Google ile giriş seçersen Google kimlik doğrulaması kullanılır.
          Şifre sıfırlama e-postası için e-posta sağlayıcısı kullanılabilir.
        </p>
        <h2 className="text-xl font-semibold">Saklama ve silme</h2>
        <p className="text-sm text-pretty">
          Hesabını sildiğinde profil, oturum ve abonelik kayıtların silinir.
        </p>
        <p className="text-sm">
          <Link href="/kvkk" className="text-primary underline-offset-4 hover:underline">
            KVKK aydınlatma metni
          </Link>
        </p>
      </main>
    </div>
  );
}
