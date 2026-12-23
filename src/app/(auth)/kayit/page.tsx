import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/features/auth/auth-card";
import { GoogleSignInButton } from "@/components/features/auth/google-sign-in-button";
import { SignUpForm } from "@/components/features/auth/sign-up-form";
import { PageFallback } from "@/components/features/page-fallback";
import { getSession } from "@/server/session";

export const metadata: Metadata = {
  title: "Kayıt",
};

function googleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

async function SignUpContent() {
  const session = await getSession();
  if (session) {
    redirect("/panel");
  }

  return (
    <AuthCard
      title="Hesap oluştur"
      description="Bir dakikada kaydol, aboneliklerini toplamaya başla."
    >
      <SignUpForm />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        veya
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleSignInButton enabled={googleEnabled()} callbackURL="/karsilama" />
      <p className="text-center text-sm text-muted-foreground">
        Zaten hesabın var mı?{" "}
        <Link href="/giris" className="text-primary underline-offset-4 hover:underline">
          Giriş yap
        </Link>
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
