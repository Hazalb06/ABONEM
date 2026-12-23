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
import { rich } from "@/lib/i18n/rich";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Giriş") };
}

function googleEnabled(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
}

async function SignInContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const t = await getT();
  const session = await getSession();
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);

  if (session) {
    redirect(nextPath);
  }

  return (
    <AuthCard
      title={t("Giriş yap")}
      description={t("Aboneliklerini görmek için hesabına gir.")}
    >
      <SignInForm nextPath={nextPath} />
      <div className="text-muted-foreground flex items-center gap-3 text-xs">
        <span className="bg-border h-px flex-1" />
        {t("veya")}
        <span className="bg-border h-px flex-1" />
      </div>
      <GoogleSignInButton enabled={googleEnabled()} callbackURL={nextPath} />
      <p className="text-muted-foreground text-center text-sm">
        {rich(t, "Hesabın yok mu? <a>Kayıt ol</a>", {
          a: (chunk) => (
            <Link
              href="/kayit"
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
