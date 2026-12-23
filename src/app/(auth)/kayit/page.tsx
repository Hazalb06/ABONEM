import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/features/auth/auth-card";
import { GoogleSignInButton } from "@/components/features/auth/google-sign-in-button";
import { SignUpForm } from "@/components/features/auth/sign-up-form";
import { PageFallback } from "@/components/features/page-fallback";
import { getSession } from "@/server/session";
import { rich } from "@/lib/i18n/rich";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Kayıt") };
}

function googleEnabled(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
}

async function SignUpContent() {
  const t = await getT();
  const session = await getSession();
  if (session) {
    redirect("/panel");
  }

  return (
    <AuthCard
      title={t("Hesap oluştur")}
      description={t("Bir dakikada kaydol, aboneliklerini toplamaya başla.")}
    >
      <SignUpForm />
      <div className="text-muted-foreground flex items-center gap-3 text-xs">
        <span className="bg-border h-px flex-1" />
        {t("veya")}
        <span className="bg-border h-px flex-1" />
      </div>
      <GoogleSignInButton enabled={googleEnabled()} callbackURL="/karsilama" />
      <p className="text-muted-foreground text-center text-sm">
        {rich(t, "Zaten hesabın var mı? <a>Giriş yap</a>", {
          a: (chunk) => (
            <Link
              href="/giris"
              className="text-primary underline-offset-4 hover:underline"
            >
              {chunk}
            </Link>
          ),
        })}
      </p>
    </AuthCard>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SignUpContent />
    </Suspense>
  );
}
