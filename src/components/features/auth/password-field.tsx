"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { passwordStrength } from "@/lib/auth-rules";
import { useT } from "@/components/i18n-provider";

type PasswordFieldProps = {
  id: string;
  label: string;
  autoComplete: string;
  value: string;
  error?: string;
  showStrength?: boolean;
  onChange: (value: string) => void;
};

export function PasswordField({
  id,
  label,
  autoComplete,
  value,
  error,
  showStrength = false,
  onChange,
}: PasswordFieldProps) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const strength = passwordStrength(value);
  const errorId = `${id}-hata`;
  const strengthId = `${id}-guc`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [error ? errorId : null, showStrength && value ? strengthId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className="pr-12"
          onChange={(event) => onChange(event.target.value)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-0 right-0"
          aria-label={visible ? t("Şifreyi gizle") : t("Şifreyi göster")}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeOffIcon aria-hidden="true" />
          ) : (
            <EyeIcon aria-hidden="true" />
          )}
        </Button>
      </div>
      {showStrength && value ? (
        <div id={strengthId} className="flex flex-col gap-1">
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={
                  strength.score >= step
                    ? "bg-primary h-1 flex-1 rounded-full"
                    : "bg-muted h-1 flex-1 rounded-full"
                }
              />
            ))}
          </div>
          <p className="text-muted-foreground text-xs">
            {t("Şifre gücü: {guc}", { guc: t(strength.label) })}
          </p>
        </div>
      ) : null}
      {error ? (
        <p id={errorId} className="text-danger text-sm">
          {t(error)}
        </p>
      ) : null}
    </div>
  );
}
