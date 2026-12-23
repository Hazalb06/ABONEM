"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { PasswordField } from "@/components/features/auth/password-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { passwordIssues } from "@/lib/auth-rules";
import { useT } from "@/components/i18n-provider";

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const t = useT();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<{ password: string }>({
    defaultValues: { password: "" },
  });
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        setFormError(null);
        const issues = passwordIssues(values.password);
        if (issues.length > 0) {
          form.setError("password", { message: issues[0] });
          return;
        }

        const { error } = await authClient.resetPassword({
          newPassword: values.password,
          token,
        });

        if (error) {
          setFormError(
            t("Bağlantı geçersiz veya süresi dolmuş. Yeni bir bağlantı iste."),
          );
          return;
        }

        router.push("/giris");
        router.refresh();
      })}
    >
      <PasswordField
        id="yeni-sifre"
        label={t("Yeni şifre")}
        autoComplete="new-password"
        value={password}
        error={form.formState.errors.password?.message}
        showStrength
        onChange={(value) => form.setValue("password", value)}
      />
      {formError ? (
        <p role="alert" className="text-danger text-sm">
          {formError}
        </p>
      ) : null}
      <Button
        type="submit"
        className="w-full"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? t("Kaydediliyor…") : t("Şifreyi kaydet")}
      </Button>
    </form>
  );
}
