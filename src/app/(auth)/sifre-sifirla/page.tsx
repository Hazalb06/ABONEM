import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/features/auth/auth-card";
import { ResetPasswordForm } from "@/components/features/auth/reset-password-form";
import { PageFallback } from "@/components/features/page-fallback";

export const metadata: Metadata = {
  title: "Şifre sıfırla",
};

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const params = await searchParams;
  const token = params.token;

  return (
    <AuthCard
      title="Yeni şifre belirle"
      description="En az 8 karakter, büyük harf, küçük harf ve rakam kullan."
    >
      {token && !params.error ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-sm text-pretty text-muted-foreground">
          Bağlantı geçersiz veya süresi dolmuş.{" "}
          <Link
            href="/sifremi-unuttum"
            className="text-primary underline-offset-4 hover:underline"
          >
            Yeni bağlantı iste
          </Link>
          .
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
