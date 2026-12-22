import type { Metadata } from "next";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: "KVKK aydınlatma metni",
};

export default function KvkkPage() {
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
        <h1 className="text-2xl font-semibold">KVKK aydınlatma metni</h1>
        <p className="text-sm text-pretty text-muted-foreground">
          Abonem, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında
          veri sorumlusu olarak kişisel verilerini yalnızca hizmeti sunmak için
          işler.
        </p>
        <h2 className="text-xl font-semibold">İşlenen veriler</h2>
        <p className="text-sm text-pretty">
          Ad, e-posta, şifrenin özeti, oturum bilgisi, abonelik kayıtların,
          kullanım işaretlerin ve tercihlerin. Kart numarası, IBAN veya CVV
          istenmez ve saklanmaz.
        </p>
        <h2 className="text-xl font-semibold">Amaç</h2>
        <p className="text-sm text-pretty">
          Hesabını açmak, aboneliklerini göstermek, hatırlatma ve tercihlerini
          saklamak, güvenliği sağlamak.
        </p>
        <h2 className="text-xl font-semibold">Hakların</h2>
        <p className="text-sm text-pretty">
          Verilerine erişebilir, düzeltebilir, silebilir ve hesabını profilden
          kapatabilirsin. Hesap silinince sana ait kayıtlar da silinir.
        </p>
        <p className="text-sm">
          Ayrıntılar için{" "}
          <Link href="/gizlilik" className="text-primary underline-offset-4 hover:underline">
            gizlilik politikasına
          </Link>{" "}
          bakabilirsin.
        </p>
      </main>
    </div>
  );
}
