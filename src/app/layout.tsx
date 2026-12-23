import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";

import { I18nProvider } from "@/components/i18n-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getLocale, getT, loadMessages } from "@/server/i18n";

import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  display: "swap",
  variable: "--font-sans",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: "Abonem", template: "%s · Abonem" },
    description: t(
      "Aboneliklerini tek yerde topla, ayda ne kadar ödediğini gör.",
    ),
  };
}

async function Document({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const [t, messages] = await Promise.all([getT(), loadMessages(locale)]);

  return (
    <html
      lang={locale}
      className={`${sans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <Script id="abonem-colorblind" strategy="beforeInteractive">
          {`try{if(localStorage.getItem("abonem-colorblind")==="1")document.documentElement.classList.add("colorblind")}catch(e){}`}
        </Script>
        <I18nProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <TooltipProvider>
              <a
                href="#icerik"
                className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2"
              >
                {t("İçeriğe geç")}
              </a>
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
