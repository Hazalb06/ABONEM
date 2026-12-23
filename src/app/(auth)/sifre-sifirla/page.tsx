import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/features/auth/auth-card";
import { ResetPasswordForm } from "@/components/features/auth/reset-password-form";
import { PageFallback } from "@/components/features/page-fallback";
import { rich } from "@/lib/i18n/rich";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Şifre sıfırla") };
}

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const t = await getT();
  const params = await searchParams;
  const token = params.token;

  return (
    <AuthCard
      title={t("Yeni şifre belirle")}
      description={t(
        "En az 8 karakter, büyük harf, küçük harf ve rakam kullan.",
      )}
    >
      {token && !params.error ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-muted-foreground text-sm text-pretty">
          {rich(
            t,
            "Bağlantı geçersiz veya süresi dolmuş. <a>Yeni bağlantı iste</a>.",
            {
              a: (chunk) => (
                <Link
                  href="/sifremi-unuttum"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {chunk}
                </Link>
              ),
            },
          )}
        </p>
      )}
    </AuthCard>
  );
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}
