import Link from "next/link";
import {
  CircleCheckIcon,
  SparklesIcon,
  WalletIcon,
} from "lucide-react";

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
];

const premiumItems = [
  "Daha uygun alternatif önerisi",
  "Nedenini ve tasarruf tutarını gör",
  "Raporunu indir",
];

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="text-lg font-semibold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            Abonem
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/giris" className={buttonVariants({ variant: "ghost" })}>
              Giriş
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="icerik" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-10">
        <section className="flex flex-col gap-4">
          <h1 className="max-w-xl text-2xl font-semibold tracking-tight text-balance">
            Aboneliklerini tek yerde gör
          </h1>
          <p className="max-w-xl text-base text-pretty text-muted-foreground">
            Ayda ne kadar ödediğini 10 saniyede anla. Kullandıklarını işaretle,
            kârı ve zararı ayırt et.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/kayit" className={buttonVariants({ size: "lg" })}>
              Hesap oluştur
            </Link>
            <Link
              href="/giris"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Giriş yap
            </Link>
          </div>
        </section>

        <section aria-labelledby="ozellikler-baslik" className="flex flex-col gap-4">
          <h2 id="ozellikler-baslik" className="text-xl font-semibold">
            Ne işe yarar?
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title}>
                  <CardHeader>
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="karsilastirma-baslik" className="flex flex-col gap-4">
          <h2 id="karsilastirma-baslik" className="text-xl font-semibold">
            Ücretsiz ve Premium
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Ücretsiz</CardTitle>
                <CardDescription>Aboneliklerini toplamaya yeter.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2 text-sm">
                  {freeItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle>Premium</CardTitle>
                  <Badge variant="outline">Premium ile aç</Badge>
                </div>
                <CardDescription>
                  Öneriler gizlenmez; kilidi açınca kullanılır.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2 text-sm">
                  {premiumItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </>
  );
}
