import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { headers } from "next/headers";
import Script from "next/script";
import { Suspense } from "react";

import { PwaRuntime } from "@/components/features/pwa/pwa-runtime";
import { I18nProvider } from "@/components/i18n-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { metadataBaseUrl } from "@/lib/app-url";
import { getLocale, getT, loadMessages } from "@/server/i18n";

import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  display: "swap",
  variable: "--font-sans",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#6e1a2e" },
    { media: "(prefers-color-scheme: dark)", color: "#1a0f12" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const description = t(
    "Aboneliklerini tek yerde topla, ayda ne kadar ödediğini gör.",
  );
  return {
    metadataBase: metadataBaseUrl(),
    title: { default: "Abonem", template: "%s · Abonem" },
    description,
    appleWebApp: {
      capable: true,
      title: "Abonem",
      statusBarStyle: "default",
    },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: "Abonem",
      title: "Abonem",
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: "Abonem",
      description,
    },
  };
}

async function Document({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const [t, messages] = await Promise.all([getT(), loadMessages(locale)]);

  return (
    <html
      lang={locale}
      className={`${sans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <Script
          id="abonem-colorblind"
          strategy="beforeInteractive"
          nonce={nonce}
        >
          {`try{if(localStorage.getItem("abonem-colorblind")==="1")document.documentElement.classList.add("colorblind")}catch(e){}try{var n=document.currentScript&&document.currentScript.nonce;if(n){var c=Document.prototype.createElement;Document.prototype.createElement=function(t,o){var el=c.call(this,t,o);if(String(t).toLowerCase()==="style")el.nonce=n;return el}}}catch(e){}`}
        </Script>
        {/* Tarayıcı kurulum isteğini sayfa hazır olmadan gönderir; kaçmasın. */}
        <Script id="abonem-install" strategy="beforeInteractive" nonce={nonce}>
          {`addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.abonemInstall=e;dispatchEvent(new Event("abonem-install"))});addEventListener("appinstalled",function(){window.abonemInstall=null;dispatchEvent(new Event("abonem-install"))})`}
        </Script>
        <I18nProvider locale={locale} messages={messages}>
          <ThemeProvider nonce={nonce}>
            <TooltipProvider>
              <a
                href="#icerik"
                className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2"
              >
                {t("İçeriğe geç")}
              </a>
              <PwaRuntime />
              {children}
              <Toaster />
            </TooltipProvider>
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

/** Dil her istekte çerezden okunur; bu yüzden belge istek anında kurulur. */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense>
      <Document>{children}</Document>
    </Suspense>
  );
}
