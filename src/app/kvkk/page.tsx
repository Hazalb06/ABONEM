import { BrandMark } from "@/components/features/brand-mark";
import type { Metadata } from "next";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { rich } from "@/lib/i18n/rich";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("KVKK aydınlatma metni") };
}

export default async function KvkkPage() {
  const t = await getT();
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between px-4">
        <Link
          href="/"
          className="focus-visible:ring-ring text-lg font-semibold focus-visible:ring-3 focus-visible:outline-none"
        >
          <BrandMark />
        </Link>
        <ThemeToggle />
      </header>
      <main
        id="icerik"
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-8"
      >
        <h1 className="text-2xl font-semibold">{t("KVKK aydınlatma metni")}</h1>
        <p className="text-muted-foreground text-sm text-pretty">
          {t(
            "Abonem, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu olarak kişisel verilerini yalnızca hizmeti sunmak için işler.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("İşlenen veriler")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Ad, e-posta, şifrenin özeti, oturum bilgisi, abonelik kayıtların, kullanım işaretlerin ve tercihlerin. Kart numarası, IBAN veya CVV istenmez ve saklanmaz. Davet ödülü için e-postanın geri çevrilemez özeti de tutulur.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Amaç")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Hesabını açmak, aboneliklerini göstermek, hatırlatma ve tercihlerini saklamak, güvenliği sağlamak.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Yapay zekâ önerileri")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Premium öneri, rapor ve asistan için servis, plan, tutar ve kullanım sıklığı Google Gemini'ye gider. Adın, e-postan, notların ve özel abonelik adın gitmez. Ücretsiz katmanda Google bu veriyi ürün geliştirmede kullanabilir.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Telefon bildirimleri")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Telefon bildirimini açarsan cihazının bildirim adresi saklanır. Hatırlatma, tarayıcının bildirim servisi (Google, Apple, Mozilla veya Microsoft) üzerinden şifreli gider. Bildirimi kapatınca ya da çıkış yapınca bu adres silinir.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Çerezler")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Yalnızca zorunlu çerezler kullanılır: oturum ve dil tercihi. Reklam veya izleme çerezi yoktur. Oturum çerezi httpOnly olur; tarayıcı betikleri bu çerezi okuyamaz. Tema tercihi tarayıcıda saklanır.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Hakların")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Verilerine erişebilir, düzeltebilir, silebilir, JSON olarak indirebilir ve hesabını profilden kapatabilirsin. Hesap silinince sana ait kayıtlar da silinir. Davet ödülünün kötüye kullanılmasını önlemek için e-posta özeti kalır.",
          )}
        </p>
        <p className="text-sm">
          {rich(
            t,
            "Ayrıntılar için <a>gizlilik politikasına</a> bakabilirsin.",
            {
              a: (chunk) => (
                <Link
                  href="/gizlilik"
                  className="text-primary underline underline-offset-4"
                >
                  {chunk}
                </Link>
              ),
            },
          )}
        </p>
      </main>
    </div>
  );
}
