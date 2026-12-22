import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/features/auth/auth-card";
import { GoogleSignInButton } from "@/components/features/auth/google-sign-in-button";
import { SignInForm } from "@/components/features/auth/sign-in-form";
import { PageFallback } from "@/components/features/page-fallback";
import { safeNextPath } from "@/lib/auth-rules";
import { getSession } from "@/server/session";

export const metadata: Metadata = {
  title: "Giriş",
};

function googleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

async function SignInContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getSession();
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);

  if (session) {
    redirect(nextPath);
  }

  return (
    <AuthCard
      title="Giriş yap"
      description="Aboneliklerini görmek için hesabına gir."
    >
      <SignInForm nextPath={nextPath} />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        veya
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleSignInButton enabled={googleEnabled()} callbackURL={nextPath} />
      <p className="text-center text-sm text-muted-foreground">
        Hesabın yok mu?{" "}
        <Link href="/kayit" className="text-primary underline-offset-4 hover:underline">
          Kayıt ol
        </Link>
      </p>
    </AuthCard>
  );
}

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SignInContent searchParams={searchParams} />
    </Suspense>
  );
}
