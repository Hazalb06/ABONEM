import { BrandMark } from "@/components/features/brand-mark";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/features/auth/onboarding-form";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { getUserSettings } from "@/server/queries/settings";
import { requireUser } from "@/server/session";
import { LanguageSelect } from "@/components/features/language-select";
import { getT } from "@/server/i18n";
import { syncInviteForUser } from "@/server/invite-cookie";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Karşılama") };
}

async function WelcomeContent() {
  const t = await getT();
  const user = await requireUser();
  await syncInviteForUser(user);
  const settings = await getUserSettings(user.id);

  if (settings) {
    redirect("/panel");
  }

  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between px-4">
        <p className="text-lg font-semibold">
          <BrandMark />
        </p>
        <div className="flex items-center gap-2">
          <LanguageSelect />
          <ThemeToggle />
        </div>
      </header>
      <main
        id="icerik"
        className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-8"
      >
        <PageHeader
          title={t("Merhaba {ad}", { ad: user.name })}
          description={t(
            "Başlamadan önce para birimini seç. Bütçe isteğe bağlı.",
          )}
        />
        <OnboardingForm />
      </main>
    </div>
  );
}

export default function WelcomePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <WelcomeContent />
    </Suspense>
  );
}
