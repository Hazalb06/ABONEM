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
import { emailSchema, passwordIssues } from "@/lib/auth-rules";
import { rich } from "@/lib/i18n/rich";
import { useT } from "@/components/i18n-provider";

type SignUpValues = {
  name: string;
  email: string;
  password: string;
  kvkk: boolean;
};

export function SignUpForm() {
  const t = useT();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<SignUpValues>({
    defaultValues: { name: "", email: "", password: "", kvkk: false },
  });
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        setFormError(null);
        let valid = true;

        if (values.name.trim().length < 2) {
          form.setError("name", { message: t("Ad en az 2 karakter olmalı.") });
          valid = false;
        }

        const emailResult = emailSchema.safeParse(values.email);
        if (!emailResult.success) {
          form.setError("email", {
            message: emailResult.error.issues[0]?.message,
          });
          valid = false;
        }

        const issues = passwordIssues(values.password);
        if (issues.length > 0) {
          form.setError("password", { message: issues[0] });
          valid = false;
        }

        if (!values.kvkk) {
          form.setError("kvkk", {
            message: t("Devam etmek için KVKK metnini onayla."),
          });
          valid = false;
        }

        if (!valid || !emailResult.success) {
          return;
        }

        const { error } = await authClient.signUp.email({
          name: values.name.trim(),
          email: emailResult.data,
          password: values.password,
        });

        if (error) {
          if (error.status === 429) {
            setFormError(
              t("Çok fazla deneme, 1 dakika sonra tekrar dene"),
            );
            return;
          }
          if (error.status === 422 || error.code === "USER_ALREADY_EXISTS") {
            setFormError(
              t("Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene."),
            );
            return;
          }
          setFormError(t("Kayıt tamamlanamadı. Lütfen tekrar dene."));
          return;
        }

        router.push("/karsilama");
        router.refresh();
      })}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="kayit-ad">{t("Ad")}</Label>
        <Input
          id="kayit-ad"
          autoComplete="name"
          maxLength={80}
          aria-invalid={Boolean(form.formState.errors.name)}
          {...form.register("name")}
        />
        {form.formState.errors.name ? (
          <p className="text-danger text-sm">
            {form.formState.errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="kayit-eposta">{t("E-posta")}</Label>
        <Input
          id="kayit-eposta"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p className="text-danger text-sm">
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>

      <PasswordField
        id="kayit-sifre"
        label={t("Şifre")}
        autoComplete="new-password"
        value={password}
        error={form.formState.errors.password?.message}
        showStrength
        onChange={(value) => form.setValue("password", value)}
      />

      <div className="flex flex-col gap-2">
        <label className="flex min-h-11 items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="accent-primary mt-1 size-5"
            {...form.register("kvkk")}
          />
          <span>
            {rich(
              t,
              "<kvkk>KVKK aydınlatma metnini</kvkk> ve <gizlilik>gizlilik politikasını</gizlilik> okudum, kabul ediyorum.",
              {
                kvkk: (chunk) => (
                  <Link
                    href="/kvkk"
                    className="text-primary underline underline-offset-4"
                  >
                    {chunk}
                  </Link>
                ),
                gizlilik: (chunk) => (
                  <Link
                    href="/gizlilik"
                    className="text-primary underline underline-offset-4"
                  >
                    {chunk}
                  </Link>
                ),
              },
            )}
          </span>
        </label>
        {form.formState.errors.kvkk ? (
          <p className="text-danger text-sm">
            {form.formState.errors.kvkk.message}
          </p>
        ) : null}
      </div>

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
        {form.formState.isSubmitting
          ? t("Hesap oluşturuluyor…")
          : t("Hesap oluştur")}
      </Button>
    </form>
  );
}
