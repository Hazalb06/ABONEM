import { BrandMark } from "@/components/features/brand-mark";
import type { Metadata } from "next";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Gizlilik") };
}

export default async function PrivacyPage() {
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
        <h1 className="text-2xl font-semibold">{t("Gizlilik politikası")}</h1>
        <p className="text-muted-foreground text-sm text-pretty">
          {t(
            "Abonem, abonelik takibi için gereken veriyi saklar. Verilerin reklam için satılmaz.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Çerezler")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Yalnızca zorunlu çerezler kullanılır: oturum ve dil tercihi. Reklam veya izleme çerezi yoktur. Oturum çerezi httpOnly olur; tarayıcı betikleri bu çerezi okuyamaz. Tema tercihi tarayıcıda saklanır.",
          )}
        </p>
        <h2 className="text-xl font-semibold">{t("Üçüncü taraflar")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Google ile giriş seçersen Google kimlik doğrulaması kullanılır. Şifre sıfırlama e-postası için e-posta sağlayıcısı kullanılabilir.",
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
        <h2 className="text-xl font-semibold">{t("Saklama ve silme")}</h2>
        <p className="text-sm text-pretty">
          {t(
            "Hesabını sildiğinde profil, oturum ve abonelik kayıtların silinir.",
          )}
        </p>
        <p className="text-sm text-pretty">
          {t(
            "Davet ödülünün aynı e-postayla ikinci kez alınmasını önlemek için e-postanın geri çevrilemez bir özeti hesap silinse de tutulur. Bu özetten e-posta adresi okunamaz.",
          )}
        </p>
        <p className="text-sm">
          <Link
            href="/kvkk"
            className="text-primary underline-offset-4 hover:underline"
          >
            {t("KVKK aydınlatma metni")}
          </Link>
        </p>
      </main>
    </div>
  );
}
