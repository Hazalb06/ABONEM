"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/i18n-provider";

export function ReportAssistant() {
  const t = useT();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setAnswer("");

    try {
      const response = await fetch("/api/premium/asistan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const data = (await response.json()) as {
          answer?: string;
          error?: string;
        };
        if (!response.ok) {
          setError(
            data.error
              ? t(data.error)
              : t("Bir sorun oluştu, lütfen tekrar dene."),
          );
          return;
        }
        setAnswer(data.answer ?? "");
        return;
      }

      if (!response.ok || !response.body) {
        setError(t("Bir sorun oluştu, lütfen tekrar dene."));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) {
          break;
        }
        text += decoder.decode(chunk.value, { stream: true });
        setAnswer(text);
      }
    } catch {
      setError(t("Bir sorun oluştu, lütfen tekrar dene."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="asistan-soru">{t("Sorun")}</Label>
        <Input
          id="asistan-soru"
          value={question}
          maxLength={280}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={t("Müzik için ne kadar ödüyorum?")}
        />
      </div>
      <Button type="submit" disabled={pending || question.trim().length < 2}>
        {pending ? t("Yanıt yazılıyor…") : t("Sor")}
      </Button>
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : null}
      {answer ? (
        <p
          aria-live="polite"
          className="bg-card ring-foreground/10 rounded-xl p-4 text-sm text-pretty whitespace-pre-line ring-1"
        >
          {answer}
        </p>
      ) : null}
    </form>
  );
}
