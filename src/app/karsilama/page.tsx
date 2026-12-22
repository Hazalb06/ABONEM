import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/features/auth/onboarding-form";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { getUserSettings } from "@/server/queries/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Karşılama",
};

async function WelcomeContent() {
  const user = await requireUser();
  const settings = await getUserSettings(user.id);

  if (settings) {
    redirect("/panel");
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-14 items-center justify-between px-4">
        <p className="text-lg font-semibold">Abonem</p>
        <ThemeToggle />
      </header>
      <main
        id="icerik"
        className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-8"
      >
        <PageHeader
          title={`Merhaba ${user.name}`}
          description="Başlamadan önce para birimini seç. Bütçe isteğe bağlı."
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
