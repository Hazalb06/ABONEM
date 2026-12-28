import Link from "next/link";
import { CircleCheckIcon, SparklesIcon, WalletIcon } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandMark } from "@/components/features/brand-mark";
import { LanguageSelect } from "@/components/features/language-select";
import { InstallPrompt } from "@/components/features/pwa/install-prompt";
import { getT } from "@/server/i18n";

const features = [
  {
    title: "Aylık toplam",
    description: "Ayda ne kadar ödediğini tek bakışta görürsün.",
    icon: WalletIcon,
  },
  {
    title: "Kullanım",
    description:
      "Bugün kullandım demen yeterli. Veri girmezsen de tahmin çalışır.",
    icon: CircleCheckIcon,
  },
  {
    title: "Karar desteği",
    description:
      "Az kullandığın abonelik için iptali düşünebilirsin. Karar senin.",
    icon: SparklesIcon,
  },
] as const;

const freeItems = [
  "Aboneliklerini ekle ve düzenle",
  "Aylık toplamı gör",
  "Kullanımını işaretle",
  "Raporunu indir",
  "Paylaşılan abonelik",
  "Bütçe uyarıları",
  "Ayda bir yapay zekâ rapor yorumu",
];

const premiumItems = [
  "Daha uygun alternatif önerisi",
  "Nedenini ve tasarruf tutarını gör",
  "Sınırsız yapay zekâ rapor yorumu",
  "Asistan",
  "Ne olurdu?",
];

export default async function Home() {
  const t = await getT();
  return (
    <>
      <header className="border-border bg-background/95 sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="focus-visible:ring-ring text-lg font-semibold focus-visible:ring-3 focus-visible:outline-none"
          >
            <BrandMark />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/giris"
              className={buttonVariants({ variant: "ghost" })}
            >
              {t("Giriş")}
            </Link>
            <LanguageSelect className="max-sm:w-11 max-sm:overflow-hidden max-sm:px-3" />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main
        id="icerik"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-10"
      >
        <section className="flex flex-col gap-4">
          <h1 className="max-w-xl text-2xl font-semibold tracking-tight text-balance">
            {t("Aboneliklerini tek yerde gör")}
          </h1>
          <p className="text-muted-foreground max-w-xl text-base text-pretty">
            {t(
              "Ayda ne kadar ödediğini 10 saniyede anla. Kullandıklarını işaretle, kârı ve zararı ayırt et.",
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/kayit" className={buttonVariants({ size: "lg" })}>
              {t("Hesap oluştur")}
            </Link>
            <Link
              href="/giris"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              {t("Giriş yap")}
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="ozellikler-baslik"
          className="flex flex-col gap-4"
        >
          <h2 id="ozellikler-baslik" className="text-xl font-semibold">
            {t("Ne işe yarar?")}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title}>
                  <CardHeader>
                    <Icon className="text-primary size-5" aria-hidden="true" />
                    <CardTitle>{t(feature.title)}</CardTitle>
                    <CardDescription>{t(feature.description)}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="karsilastirma-baslik"
          className="flex flex-col gap-4"
        >
          <h2 id="karsilastirma-baslik" className="text-xl font-semibold">
            {t("Ücretsiz ve Premium")}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("Ücretsiz")}</CardTitle>
                <CardDescription>
                  {t(
                    "Takip, rapor indirme, paylaşım ve bütçe uyarıları ücretsiz.",
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2 text-sm">
                  {freeItems.map((item) => (
                    <li key={item}>{t(item)}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle>Premium</CardTitle>
                  <Badge variant="outline">{t("Premium ile aç")}</Badge>
                </div>
                <CardDescription>
                  {t(
                    "Yapay zekâ önerileri gizlenmez; kilidi açınca kullanılır.",
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2 text-sm">
                  {premiumItems.map((item) => (
                    <li key={item}>{t(item)}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Sonradan beliren kart en altta durur; sayfa kaymaz. */}
        <InstallPrompt />
      </main>
    </>
  );
}
