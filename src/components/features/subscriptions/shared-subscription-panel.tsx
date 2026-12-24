"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toBase, type CurrencyCode, type FxRates } from "@/lib/calc";
import { formatDate, formatDayMonth, formatFxMoney } from "@/lib/format";
import {
  exceedsPlanLimit,
  peopleCount,
  receivableMinor,
  SHARE_MODES,
  sharesExceedPrice,
  splitShares,
  whatsappShareHref,
  type ShareMode,
} from "@/lib/split";
import { formatPriceInput, parsePriceInput } from "@/lib/subscription";
import { saveSharedSplit, setMemberPaid } from "@/server/actions/share";
import { useT } from "@/components/i18n-provider";

type MemberDraft = {
  key: string;
  id?: string;
  name: string;
  amount: string;
  percent: string;
};

type SavedMember = {
  id: string;
  name: string;
  shareMinor: number;
  sharePercent: number | null;
  paid: boolean;
};

const MODE_LABELS: Record<ShareMode, string> = {
  EQUAL: "Eşit",
  AMOUNT: "Özel tutar",
  PERCENT: "Yüzde",
};

export function SharedSubscriptionPanel({
  subscriptionId,
  priceMinor,
  currency,
  rates,
  isShared,
  shareMode,
  members,
  maxMembers,
  periodIso,
  serviceName,
  planName,
  nextRenewalDate,
  locked = false,
}: {
  subscriptionId: string;
  priceMinor: number;
  currency: CurrencyCode;
  rates: FxRates;
  isShared: boolean;
  shareMode: ShareMode;
  members: SavedMember[];
  maxMembers: number;
  periodIso: string;
  serviceName: string;
  planName: string;
  nextRenewalDate: string;
  locked?: boolean;
}) {
  const t = useT();
  const router = useRouter();

  // Öneri kartından gelince sayfa geç yüklense de ortak bölüme iner.
  useEffect(() => {
    if (window.location.hash === "#ortak-abonelik") {
      document.getElementById("ortak-abonelik")?.scrollIntoView();
    }
  }, []);

  const [shared, setShared] = useState(isShared);
  const [mode, setMode] = useState<ShareMode>(shareMode);
  const [ownerPercent, setOwnerPercent] = useState(() => {
    const used = members.reduce(
      (sum, member) => sum + (member.sharePercent ?? 0),
      0,
    );
    return String(Math.max(0, 100 - used));
  });
  const [drafts, setDrafts] = useState<MemberDraft[]>(() =>
    members.map((member) => ({
      key: member.id,
      id: member.id,
      name: member.name,
      amount: formatPriceInput(member.shareMinor),
      percent: String(member.sharePercent ?? 0),
    })),
  );
  const [pending, setPending] = useState(false);

  const namedDrafts = drafts.filter((draft) => draft.name.trim());
  const preview = useMemo(() => {
    return splitShares({
      totalMinor: priceMinor,
      mode,
      ownerPercent: Number.parseInt(ownerPercent, 10),
      members: namedDrafts.map((draft) => ({
        name: draft.name,
        amountMinor: parsePriceInput(draft.amount) ?? -1,
        percent: Number.parseInt(draft.percent, 10),
      })),
    });
  }, [namedDrafts, mode, ownerPercent, priceMinor]);

  const people = peopleCount(namedDrafts.length);
  const overLimit = shared && exceedsPlanLimit(people, maxMembers);
  const savedSharesExceed =
    isShared &&
    shareMode === "AMOUNT" &&
    sharesExceedPrice(
      priceMinor,
      members.map((member) => member.shareMinor),
    );
  const receivable = receivableMinor(
    members.map((member) => ({
      shareMinor: member.shareMinor,
      paid: member.paid,
    })),
  );
  const canSave = !locked && !pending && (!shared || preview.ok);

  async function save() {
    setPending(true);
    const result = await saveSharedSplit({
      subscriptionId,
      isShared: shared,
      shareMode: mode,
      ownerPercent: Number.parseInt(ownerPercent, 10),
      members: drafts
        .filter((draft) => draft.name.trim())
        .map((draft) => ({
          id: draft.id,
          name: draft.name,
          amount: draft.amount,
          percent: Number.parseInt(draft.percent, 10),
        })),
    });
    setPending(false);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(result.success ?? "Paylaşım kaydedildi."));
    router.refresh();
  }

  async function togglePaid(member: SavedMember, paid: boolean) {
    const result = await setMemberPaid(member.id, paid);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(result.success ?? "Ödendi olarak işaretlendi."));
    router.refresh();
  }

  function shareLabel(amountMinor: number): string {
    const baseMinor = toBase(amountMinor, currency, rates);
    return formatFxMoney(
      amountMinor,
      currency,
      baseMinor,
      t.locale,
      rates.base ?? "TRY",
    );
  }

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">{t("Paylaşılan abonelik")}</h2>
          {locked ? <Badge>{t("Premium")}</Badge> : null}
        </div>
        {locked ? (
          <p className="text-sm text-pretty">
            {t("Paylaşımı kullanmak için Premium gerekir.")}{" "}
            <a href="/premium" className="text-primary underline-offset-4 hover:underline">
              {t("Premium ile aç")}
            </a>
          </p>
        ) : null}
        {savedSharesExceed ? (
          <p role="alert" className="text-warning text-sm">
            {t("Paylar yeni fiyatı aşıyor, payları güncelle")}
          </p>
        ) : null}
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={shared}
            onChange={(event) => setShared(event.target.checked)}
            disabled={locked}
            className="accent-primary size-5"
          />
          {t("Bu aboneliği başkalarıyla paylaşıyorum")}
        </label>
      </div>

      {shared ? (
        <>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium">{t("Pay biçimi")}</legend>
            <div className="flex flex-wrap gap-2">
              {SHARE_MODES.map((item) => (
                <label
                  key={item}
                  className="flex min-h-11 items-center gap-2 text-sm"
                >
                  <input
                    type="radio"
                    name={`pay-bicimi-${subscriptionId}`}
                    checked={mode === item}
                    onChange={() => setMode(item)}
                    disabled={locked}
                    className="accent-primary size-5"
                  />
                  {t(MODE_LABELS[item])}
                </label>
              ))}
            </div>
          </fieldset>

          {mode === "PERCENT" ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor={`sahip-yuzde-${subscriptionId}`}>
                {t("Senin yüzden")}
              </Label>
              <Input
                id={`sahip-yuzde-${subscriptionId}`}
                inputMode="numeric"
                value={ownerPercent}
                disabled={locked}
                onChange={(event) => setOwnerPercent(event.target.value)}
              />
            </div>
          ) : null}

          <ul className="flex flex-col gap-3">
            {drafts.map((draft) => (
              <li key={draft.key} className="flex flex-col gap-2">
                <Label htmlFor={`uye-ad-${draft.key}`}>{t("Üye adı")}</Label>
                <Input
                  id={`uye-ad-${draft.key}`}
                  value={draft.name}
                  maxLength={40}
                  disabled={locked}
                  onChange={(event) =>
                    setDrafts((current) =>
                      current.map((item) =>
                        item.key === draft.key
                          ? { ...item, name: event.target.value }
                          : item,
                      ),
                    )
                  }
                />
                {mode === "AMOUNT" ? (
                  <>
                    <Label htmlFor={`uye-tutar-${draft.key}`}>
                      {t("Üye payı")}
                    </Label>
                    <Input
                      id={`uye-tutar-${draft.key}`}
                      inputMode="decimal"
                      value={draft.amount}
                      disabled={locked}
                      onChange={(event) =>
                        setDrafts((current) =>
                          current.map((item) =>
                            item.key === draft.key
                              ? { ...item, amount: event.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  </>
                ) : null}
                {mode === "PERCENT" ? (
                  <>
                    <Label htmlFor={`uye-yuzde-${draft.key}`}>
                      {t("Üye yüzdesi")}
                    </Label>
                    <Input
                      id={`uye-yuzde-${draft.key}`}
                      inputMode="numeric"
                      value={draft.percent}
                      disabled={locked}
                      onChange={(event) =>
                        setDrafts((current) =>
                          current.map((item) =>
                            item.key === draft.key
                              ? { ...item, percent: event.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  </>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  disabled={locked}
                  onClick={() =>
                    setDrafts((current) =>
                      current.filter((item) => item.key !== draft.key),
                    )
                  }
                >
                  {t("Üyeyi çıkar")}
                </Button>
              </li>
            ))}
          </ul>

          <Button
            type="button"
            variant="outline"
            disabled={locked}
            onClick={() =>
              setDrafts((current) => [
                ...current,
                {
                  key: `yeni-${current.length + 1}-${Date.now()}`,
                  name: "",
                  amount: "",
                  percent: "0",
                },
              ])
            }
          >
            {t("Üye ekle")}
          </Button>

          {preview.ok ? (
            <div className="flex flex-col gap-2 text-sm">
              <p>
                {t("Senin payın")}{" "}
                <MoneyText
                  amountMinor={preview.ownerShareMinor}
                  currency={currency}
                  baseMinor={toBase(preview.ownerShareMinor, currency, rates)}
                />
              </p>
              {mode === "EQUAL" && preview.remainderMinor > 0 ? (
                <p className="text-muted-foreground">
                  {t("Kuruş farkı senin payına eklendi.")}
                </p>
              ) : null}
              {preview.members.length === 0 ? (
                <p className="text-muted-foreground">
                  {t("Üye yoksa paylaşım bireysel sayılır.")}
                </p>
              ) : null}
            </div>
          ) : (
            <p role="alert" className="text-danger text-sm">
              {t(preview.error)}
            </p>
          )}

          {overLimit ? (
            <p role="status" className="text-warning text-sm">
              {t("Bu planda en fazla {kisi} kişi olabilir.", {
                kisi: maxMembers,
              })}
            </p>
          ) : null}
        </>
      ) : null}

      <Button type="button" onClick={() => void save()} disabled={!canSave}>
        {pending ? t("Kaydediliyor…") : t("Paylaşımı kaydet")}
      </Button>

      {isShared && members.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground text-sm">
            {t("Bu dönem: {tarih}", {
              tarih: formatDate(
                new Date(`${periodIso}T00:00:00.000Z`),
                t.locale,
              ),
            })}
          </p>
          <div className="flex flex-wrap items-center">
            <span className="sr-only">{t("Üyeler")}</span>
            {members.map((member) => (
              <ServiceAvatar
                key={member.id}
                name={member.name}
                className="-ml-2 first:ml-0"
              />
            ))}
          </div>
          <p className="text-sm">
            {t("Toplam alacak")}{" "}
            <MoneyText
              amountMinor={receivable}
              currency={currency}
              baseMinor={toBase(receivable, currency, rates)}
            />
          </p>
          <ul className="flex flex-col gap-3">
            {members.map((member) => {
              const reminder = t(
                "{servis} {plan} payın {tutar}, ödeme {tarih}",
                {
                  servis: serviceName,
                  plan: planName,
                  tutar: shareLabel(member.shareMinor),
                  tarih: formatDayMonth(
                    new Date(`${nextRenewalDate}T00:00:00.000Z`),
                    t.locale,
                  ),
                },
              );
              return (
                <li
                  key={member.id}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-medium">{member.name}</span>
                    <MoneyText
                      amountMinor={member.shareMinor}
                      currency={currency}
                      baseMinor={toBase(member.shareMinor, currency, rates)}
                    />
                    <Badge variant={member.paid ? "success" : "warning"}>
                      {member.paid ? t("Ödedi") : t("Ödemedi")}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={locked}
                      onClick={() => void togglePaid(member, !member.paid)}
                    >
                      {member.paid
                        ? t("Ödemedi işaretle")
                        : t("Ödedi işaretle")}
                    </Button>
                    <a
                      href={whatsappShareHref(reminder)}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({ variant: "outline" })}
                    >
                      {t("WhatsApp ile hatırlat")}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
