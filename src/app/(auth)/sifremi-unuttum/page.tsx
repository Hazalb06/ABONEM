import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/features/auth/auth-card";
import { ForgotPasswordForm } from "@/components/features/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Şifremi unuttum",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Şifremi unuttum"
      description="E-posta adresini yaz. Kayıtlıysa sıfırlama bağlantısı gönderilir."
    >
      <ForgotPasswordForm />
      <p className="text-center text-sm">
        <Link href="/giris" className="text-primary underline-offset-4 hover:underline">
          Girişe dön
        </Link>
      </p>
    </AuthCard>
  );
}
