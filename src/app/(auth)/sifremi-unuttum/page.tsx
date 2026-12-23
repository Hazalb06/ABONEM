import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/features/auth/auth-card";
import { ForgotPasswordForm } from "@/components/features/auth/forgot-password-form";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Şifremi unuttum") };
}

export default async function ForgotPasswordPage() {
  const t = await getT();
  return (
    <AuthCard
      title={t("Şifremi unuttum")}
      description={t(
        "E-posta adresini yaz. Kayıtlıysa sıfırlama bağlantısı gönderilir.",
      )}
    >
      <ForgotPasswordForm />
      <p className="text-center text-sm">
        <Link
          href="/giris"
          className="text-primary underline-offset-4 hover:underline"
        >
          {t("Girişe dön")}
        </Link>
      </p>
    </AuthCard>
  );
}
