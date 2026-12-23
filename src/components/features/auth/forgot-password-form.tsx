"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { emailSchema } from "@/lib/auth-rules";
import { useT } from "@/components/i18n-provider";

export function ForgotPasswordForm() {
  const t = useT();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<{ email: string }>({
    defaultValues: { email: "" },
  });

  if (done) {
    return (
      <p className="text-muted-foreground text-sm text-pretty">
        {t(
          "Bu e-posta kayıtlıysa sıfırlama bağlantısı gönderildi. Gelen kutunu kontrol et.",
        )}
      </p>
    );
  }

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

        const { error } = await authClient.requestPasswordReset({
          email: emailResult.data,
          redirectTo: "/sifre-sifirla",
        });

        if (error?.status === 429) {
          setFormError(t("Çok fazla deneme yaptın. Biraz sonra tekrar dene."));
          return;
        }

        setDone(true);
      })}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="sifre-eposta">{t("E-posta")}</Label>
        <Input
          id="sifre-eposta"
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
          ? t("Gönderiliyor…")
          : t("Bağlantı gönder")}
      </Button>
    </form>
  );
}
