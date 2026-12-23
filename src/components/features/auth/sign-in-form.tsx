"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { PasswordField } from "@/components/features/auth/password-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { emailSchema } from "@/lib/auth-rules";
import { useT } from "@/components/i18n-provider";

type SignInValues = {
  email: string;
  password: string;
};

type SignInFormProps = {
  nextPath: string;
};

export function SignInForm({ nextPath }: SignInFormProps) {
  const t = useT();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<SignInValues>({
    defaultValues: { email: "", password: "" },
  });
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        setFormError(null);
        const emailResult = emailSchema.safeParse(values.email);
        if (!emailResult.success) {
          form.setError("email", {
            message: emailResult.error.issues[0]?.message,
          });
          return;
        }
        if (!values.password) {
          form.setError("password", { message: t("Şifreni yaz.") });
          return;
        }

        const { error } = await authClient.signIn.email({
          email: emailResult.data,
          password: values.password,
        });

        if (error) {
          if (error.status === 429) {
            setFormError(
              t("Çok fazla deneme yaptın. Bir dakika sonra tekrar dene."),
            );
            return;
          }
          setFormError(t("E-posta veya şifre hatalı."));
          return;
        }

        router.push(nextPath);
        router.refresh();
      })}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="giris-eposta">{t("E-posta")}</Label>
        <Input
          id="giris-eposta"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(form.formState.errors.email)}
          aria-describedby={
            form.formState.errors.email ? "giris-eposta-hata" : undefined
          }
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p id="giris-eposta-hata" className="text-danger text-sm">
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>

      <PasswordField
        id="giris-sifre"
        label={t("Şifre")}
        autoComplete="current-password"
        value={password}
        error={form.formState.errors.password?.message}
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
        {form.formState.isSubmitting ? t("Giriş yapılıyor…") : t("Giriş yap")}
      </Button>

      <p className="text-center text-sm">
        <Link
          href="/sifremi-unuttum"
          className="text-primary underline-offset-4 hover:underline"
        >
          {t("Şifremi unuttum")}
        </Link>
      </p>
    </form>
  );
}
