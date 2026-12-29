"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, GraduationCapIcon, SearchIcon } from "lucide-react";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import {
  SubscriptionFields,
  type SubscriptionDetailsValue,
} from "@/components/features/subscriptions/subscription-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NEW_SUBSCRIPTION_EVENT } from "@/lib/new-subscription-event";
import { toIsoDateUtc, istanbulTodayUtc, type CurrencyCode } from "@/lib/calc";
import { formatDate, formatMoney } from "@/lib/format";
import {
  CATEGORY_TONE_CLASS,
  CYCLE_LABELS,
  NAME_MAX_LENGTH,
  POPULAR_SERVICE_SLUGS,
  formatPriceInput,
  parsePriceInput,
  subscriptionNameKey,
} from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { BudgetAddWarning } from "@/components/features/subscriptions/budget-add-warning";
import { createSubscription } from "@/server/actions/subscription";
import { playGeneratedMoneySound, prepareMoneySound } from "@/lib/money-sound";
import type { FxRates } from "@/lib/calc";
import { directAmountPlan, orderedCatalogPlans } from "@/lib/subscription";
import type {
  CatalogCategory,
  CatalogPlan,
  CatalogService,
} from "@/server/queries/catalog";
import { LOCALE_TAGS } from "@/lib/i18n/config";
import { planLabel } from "@/lib/i18n/translate";
import { useT } from "@/components/i18n-provider";

type AddSubscriptionWizardProps = {
  categories: CatalogCategory[];
  services: CatalogService[];
  defaultCurrency: CurrencyCode;
  /** Kayıtlı servis kimliği → abonelik kimliği. */
  owned: Record<string, string>;
  isStudent: boolean;
  monthlyBudgetMinor: number | null;
  currentMonthlyMinor: number;
  rates: FxRates;
  budgetAlertsEnabled: boolean;
  cards: { id: string; name: string }[];
  playMoneySound: boolean;
};

function todayIso(): string {
  return toIsoDateUtc(istanbulTodayUtc());
}

function emptyDetails(defaultCurrency: CurrencyCode): SubscriptionDetailsValue {
  return {
    startDate: todayIso(),
    nextRenewalDate: "",
    billingCycle: "MONTHLY",
    currency: defaultCurrency,
    paymentLabel: "Kredi kartı",
    paymentCardId: "",
    notes: "",
    autoRenew: true,
    isTrial: false,
    trialEndsAt: "",
    priceInput: "",
    planName: "",
    amountKind: "FIXED",
    isMandatory: false,
    installmentEnabled: false,
    installmentCount: "12",
    installmentCurrent: "1",
  };
}

/**
 * Next.js çıkılan sayfayı arka planda saklar. Form sıfırlanmazsa geri
 * dönünce eski abonelik dolu gelir ve ikinci kez kaydedilebilir.
 */
export function AddSubscriptionWizard(props: AddSubscriptionWizardProps) {
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const reset = () => setFormKey((key) => key + 1);
    window.addEventListener(NEW_SUBSCRIPTION_EVENT, reset);
    return () => {
      window.removeEventListener(NEW_SUBSCRIPTION_EVENT, reset);
      reset();
    };
  }, []);

  return <WizardForm key={formKey} {...props} />;
}

function WizardForm({
  categories,
  services,
  defaultCurrency,
  owned,
  isStudent,
  monthlyBudgetMinor,
  currentMonthlyMinor,
  rates,
  budgetAlertsEnabled,
  cards,
  playMoneySound,
}: AddSubscriptionWizardProps) {
  const t = useT();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [custom, setCustom] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCategoryId, setCustomCategoryId] = useState(
    categories.find((item) => item.slug === "diger")?.id ??
      categories[0]?.id ??
      "",
  );
  const [service, setService] = useState<CatalogService | null>(null);
  const [chosenPlanName, setChosenPlanName] = useState("");
  const [details, setDetails] = useState(() => emptyDetails(defaultCurrency));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  const filtered = useMemo(() => {
    const needle = debouncedQuery.trim()
      ? subscriptionNameKey(debouncedQuery)
      : "";
    return services.filter((item) => {
      const matchesCategory =
        category === "all" || item.categorySlug === category;
      const matchesQuery =
        needle.length === 0 ||
        subscriptionNameKey(item.name).includes(needle) ||
        subscriptionNameKey(t(item.name)).includes(needle) ||
        (item.slug === "icloud-plus" &&
          ["Apple TV+", "Apple Arcade"].some((name) =>
            subscriptionNameKey(name).includes(needle),
          )) ||
        item.plans.some((plan) =>
          subscriptionNameKey(`${item.name} ${plan.name}`).includes(needle),
        );
      return matchesCategory && matchesQuery;
    });
  }, [category, debouncedQuery, services, t]);

  const popular = useMemo(
    () =>
      POPULAR_SERVICE_SLUGS.map((slug) =>
        services.find((item) => item.slug === slug),
      ).filter((item): item is CatalogService => Boolean(item)),
    [services],
  );

  const skippedPlans =
    !custom &&
    service !== null &&
    directAmountPlan(service, isStudent) !== null;
  const selectedPlan = custom
    ? undefined
    : service?.plans.find((plan) => plan.name === chosenPlanName);
  const hasKnownPrice = Boolean(service?.plans.some((plan) => plan.checkedAt));

  // Fiyatı bilinen planların en eski kontrol tarihi yazılır.
  const oldestCheck = service?.plans
    .map((plan) => plan.checkedAt ?? plan.startingPrice?.checkedAt ?? null)
    .filter((value): value is string => value !== null)
    .sort()[0];
  const checkedLabel = oldestCheck
    ? formatDate(new Date(`${oldestCheck}T00:00:00.000Z`), t.locale)
    : null;

  function clearPlan() {
    setChosenPlanName("");
    setDetails((current) => ({
      ...current,
      planName: "",
      priceInput: "",
      currency: defaultCurrency,
    }));
  }

  function chooseService(next: CatalogService) {
    const ownedId = owned[next.id];
    if (ownedId) {
      toast.info(
        t("{servis} zaten kayıtlı, sayfasını açtık.", { servis: next.name }),
      );
      router.push(`/abonelikler/${ownedId}`);
      return;
    }
    if (custom || next.id !== service?.id) {
      clearPlan();
    }
    setCustom(false);
    setService(next);
    setDetails((current) => ({
      ...current,
      amountKind: next.amountKind,
      isMandatory: next.isMandatory,
    }));
    setError(null);
    const direct = directAmountPlan(next, isStudent);
    if (direct) {
      const kept =
        !custom && next.id === service?.id
          ? next.plans.find((plan) => plan.name === chosenPlanName)
          : undefined;
      if (!kept) {
        setChosenPlanName(direct.name);
        setDetails((current) => ({
          ...current,
          planName: direct.name,
          priceInput: "",
          currency: defaultCurrency,
          billingCycle: direct.billingCycle,
        }));
      }
      setStep(3);
      window.scrollTo({ top: 0 });
      return;
    }
    setStep(2);
  }

  function chooseDirectPlan(name: string) {
    const next = service?.plans.find((plan) => plan.name === name);
    if (!next) {
      return;
    }
    setChosenPlanName(next.name);
    setDetails((current) => ({
      ...current,
      planName: next.name,
      billingCycle: next.billingCycle,
    }));
  }

  function startingPriceLabel(plan: CatalogPlan): string | null {
    if (!plan.startingPrice) {
      return null;
    }
    return t("{tutar} / {donem} fiyatından başlayan", {
      tutar: formatMoney(
        plan.startingPrice.priceMinor,
        plan.currency,
        t.locale,
      ),
      donem: t(CYCLE_LABELS[plan.billingCycle]).toLocaleLowerCase(
        LOCALE_TAGS[t.locale],
      ),
    });
  }

  function chooseCustom() {
    if (service) {
      clearPlan();
    }
    setCustom(true);
    setService(null);
    setError(null);
    setStep(2);
  }

  /** Lira kullanmayan kişi başka ülkededir; Türkiye fiyatı ona uymaz. */
  function isTurkeyPrice(plan: CatalogPlan): boolean {
    return (
      defaultCurrency !== "TRY" &&
      plan.currency === "TRY" &&
      plan.checkedAt !== null
    );
  }

  function choosePlan(next: CatalogPlan) {
    const usable = next.checkedAt !== null && !isTurkeyPrice(next);
    setChosenPlanName(next.name);
    setDetails((current) => {
      const typed = current.priceInput.trim();
      // Önceki plandan otomatik gelen fiyat, elle yazılmış sayılmaz.
      const isCatalogPrice = Boolean(
        service?.plans.some(
          (plan) => formatPriceInput(plan.priceMinor) === typed,
        ),
      );
      return {
        ...current,
        planName: next.name,
        priceInput:
          typed.length > 0 && !isCatalogPrice
            ? current.priceInput
            : usable
              ? formatPriceInput(next.priceMinor)
              : "",
        // Fiyatı bilinmeyen veya Türkiye fiyatı olan planda profilde seçilen para birimi geçerlidir.
        currency: usable ? next.currency : defaultCurrency,
        billingCycle: next.billingCycle,
      };
    });
    setError(null);
    setStep(3);
    window.scrollTo({ top: 0 });
  }

  function chooseUnlistedPlan() {
    clearPlan();
    setError(null);
    setStep(3);
  }

  function goCustomDetails() {
    if (customName.trim().length === 0) {
      setError(t("Özel abonelik için bir ad yaz."));
      return;
    }
    if (customName.trim().length > NAME_MAX_LENGTH) {
      setError(t("Ad en fazla 100 karakter olabilir."));
      return;
    }
    if (details.planName.trim().length === 0) {
      setError(t("Plan adı yaz."));
      return;
    }
    if (!customCategoryId) {
      setError(t("Özel abonelik için bir kategori seç."));
      return;
    }
    const priceMinor = parsePriceInput(details.priceInput);
    if (priceMinor === null) {
      setError(t("Tutarı 229,99 gibi yaz."));
      return;
    }
    setError(null);
    setStep(3);
  }

  async function submit() {
    const priceMinor = parsePriceInput(details.priceInput);
    if (priceMinor === null) {
      setError(t("Tutarı 229,99 gibi yaz."));
      return;
    }

    if (playMoneySound) {
      prepareMoneySound();
    }
    setPending(true);
    setError(null);

    const result = await createSubscription({
      serviceId: custom ? null : (service?.id ?? null),
      customName: custom ? customName.trim() : null,
      categoryId: custom ? customCategoryId : null,
      planName: details.planName.trim(),
      priceMinor,
      currency: details.currency,
      billingCycle: details.billingCycle,
      startDate: details.startDate,
      nextRenewalDate: details.nextRenewalDate,
      autoRenew: details.autoRenew,
      paymentLabel: details.paymentLabel,
      paymentCardId: details.paymentCardId || null,
      notes: details.notes,
      isTrial: details.isTrial,
      trialEndsAt: details.trialEndsAt,
      amountKind: details.amountKind,
      isMandatory: details.isMandatory,
      installmentCount: details.installmentEnabled
        ? Number(details.installmentCount)
        : null,
      installmentCurrent: details.installmentEnabled
        ? Number(details.installmentCurrent)
        : undefined,
    });

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    toast.success(t(result.success ?? t("Abonelik eklendi.")));
    if (playMoneySound) {
      void playGeneratedMoneySound();
    }
    router.push("/abonelikler");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-3 gap-2 text-sm">
        {[t("Servis"), t("Plan"), t("Ayrıntı")].map((label, index) => {
          const current = (index + 1) as 1 | 2 | 3;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={
                  current >= step || pending || (current === 2 && skippedPlans)
                }
                aria-current={step === current ? "step" : undefined}
                onClick={() => {
                  setError(null);
                  setStep(current);
                }}
                className={cn(
                  "focus-visible:ring-ring min-h-11 w-full rounded-lg px-3 py-2 text-center focus-visible:ring-3 focus-visible:outline-none",
                  step === current
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                  current < step &&
                    !(current === 2 && skippedPlans) &&
                    "hover:text-foreground underline-offset-4 hover:underline",
                )}
              >
                {current}. {label}
              </button>
            </li>
          );
        })}
      </ol>

      {step === 1 ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="servis-ara">{t("Servis ara")}</Label>
            <div className="relative">
              <SearchIcon
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                id="servis-ara"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
                placeholder="Netflix, Spotify…"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={category === "all" ? "default" : "outline"}
              onClick={() => setCategory("all")}
            >
              {t("Tümü")}
            </Button>
            {categories.map((item) => (
              <Button
                key={item.slug}
                type="button"
                variant={category === item.slug ? "default" : "outline"}
                onClick={() => setCategory(item.slug)}
              >
                {t(item.name)}
              </Button>
            ))}
          </div>

          {debouncedQuery.trim().length === 0 && category === "all" ? (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-medium">
                {t("Popüler servisler")}
              </h2>
              <ServiceGrid
                services={popular}
                owned={owned}
                onSelect={chooseService}
              />
            </section>
          ) : null}

          <section className="flex flex-col gap-3">
            <h2 className="text-base font-medium">{t("Tüm servisler")}</h2>
            {filtered.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {t("Eşleşen servis yok. Özel abonelik ekleyebilirsin.")}
              </p>
            ) : (
              <ServiceGrid
                services={filtered}
                owned={owned}
                onSelect={chooseService}
              />
            )}
          </section>

          <Button type="button" variant="secondary" onClick={chooseCustom}>
            {t("Listede yok → Kendi adınla ekle")}
          </Button>
        </div>
      ) : null}

      {step === 2 && !custom && service ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <ServiceAvatar
              name={service.name}
              brandColor={service.brandColor}
            />
            <div>
              <h2 className="text-lg font-semibold">{service.name}</h2>
              <p className="text-muted-foreground text-sm">
                {t("Planını seç.")}
              </p>
              {service.slug === "icloud-plus" ? (
                <p className="text-sm text-pretty">
                  {t(
                    "Türkiye'de Apple TV ve Apple Arcade iCloud+ ile birlikte gelir.",
                  )}
                </p>
              ) : null}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {service.plans.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {t(
                  "Bu serviste sana uygun plan yok. Planım listede yok ile devam edebilirsin.",
                )}
              </p>
            ) : null}
            {orderedCatalogPlans(service.plans, isStudent).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => choosePlan(item)}
                className="bg-card ring-foreground/10 hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col gap-2 rounded-xl p-4 text-left ring-1 focus-visible:ring-3 focus-visible:outline-none"
              >
                <span className="font-medium">{planLabel(t, item.name)}</span>
                {item.checkedAt ? (
                  <span className="flex flex-wrap items-baseline gap-1">
                    <MoneyText
                      amountMinor={item.priceMinor}
                      currency={item.currency}
                    />
                    <span className="text-muted-foreground text-sm">
                      /{" "}
                      {t(CYCLE_LABELS[item.billingCycle]).toLocaleLowerCase(
                        LOCALE_TAGS[t.locale],
                      )}
                    </span>
                  </span>
                ) : item.startingPrice ? (
                  <span className="text-sm">{startingPriceLabel(item)}</span>
                ) : (
                  <span className="text-muted-foreground text-sm">
                    {t("Seç ve tutarını yaz")}
                  </span>
                )}
                <span className="flex flex-wrap gap-2">
                  {isTurkeyPrice(item) ? (
                    <Badge variant="secondary">{t("Türkiye fiyatı")}</Badge>
                  ) : null}
                  <Badge variant="outline">
                    {t("{sayi} kişi", { sayi: item.maxMembers })}
                  </Badge>
                  {item.isStudent ? (
                    <Badge variant="secondary">{t("Öğrenci")}</Badge>
                  ) : null}
                </span>
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={chooseUnlistedPlan}
          >
            {t("Planım listede yok")}
          </Button>
          {service.plans.some(isTurkeyPrice) ? (
            <p className="text-sm">
              {t(
                "Türkiye fiyatları bilgi içindir. Planı seçince kendi ülkende ödediğin tutarı yaz.",
              )}
            </p>
          ) : null}
          {checkedLabel ? (
            <p className="text-muted-foreground text-sm">
              {hasKnownPrice
                ? t(
                    "Fiyatlar {tarih} tarihinde kontrol edildi. Senin tutarın farklıysa aşağıya yaz.",
                    { tarih: checkedLabel },
                  )
                : t("Fiyatlar {tarih} tarihinde kontrol edildi.", {
                    tarih: checkedLabel,
                  })}
            </p>
          ) : null}
          {hasKnownPrice ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="elle-fiyat">{t("Fiyatı elle değiştir")}</Label>
              <Input
                id="elle-fiyat"
                inputMode="decimal"
                value={details.priceInput}
                onChange={(event) =>
                  setDetails((current) => ({
                    ...current,
                    priceInput: event.target.value,
                  }))
                }
                placeholder={t("Plan seçince dolar, istersen değiştir")}
              />
            </div>
          ) : null}
          <Button type="button" variant="outline" onClick={() => setStep(1)}>
            {t("Geri")}
          </Button>
        </div>
      ) : null}

      {step === 2 && custom ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ozel-ad">{t("Abonelik adı")}</Label>
            <Input
              id="ozel-ad"
              value={customName}
              maxLength={NAME_MAX_LENGTH + 20}
              onChange={(event) => setCustomName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="ozel-kategori">{t("Kategori")}</Label>
            <select
              id="ozel-kategori"
              className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
              value={customCategoryId}
              onChange={(event) => setCustomCategoryId(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(item.name)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="ozel-plan">{t("Plan adı")}</Label>
            <Input
              id="ozel-plan"
              value={details.planName}
              maxLength={NAME_MAX_LENGTH}
              onChange={(event) =>
                setDetails((current) => ({
                  ...current,
                  planName: event.target.value,
                }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="ozel-tutar">{t("Tutar")}</Label>
            <Input
              id="ozel-tutar"
              inputMode="decimal"
              value={details.priceInput}
              onChange={(event) =>
                setDetails((current) => ({
                  ...current,
                  priceInput: event.target.value,
                }))
              }
              placeholder={t("0 veya 149,99")}
            />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              {t("Geri")}
            </Button>
            <Button type="button" onClick={goCustomDetails}>
              {t("Devam")}
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="flex flex-col gap-4">
          {!custom && service && selectedPlan && !selectedPlan.checkedAt ? (
            <div className="flex items-center gap-3">
              <ServiceAvatar
                name={service.name}
                brandColor={service.brandColor}
              />
              <div className="min-w-0">
                <h2 className="text-lg font-semibold">{t(service.name)}</h2>
                <p className="text-muted-foreground text-sm text-pretty">
                  {service.directAmount || selectedPlan.startingPrice
                    ? t("Bu ödeme kişiye göre değişir. Kendi tutarını yaz.")
                    : t("Ödediğin tutarı yaz.")}
                </p>
                {selectedPlan.startingPrice ? (
                  <p className="text-sm">{startingPriceLabel(selectedPlan)}</p>
                ) : null}
              </div>
            </div>
          ) : null}
          {skippedPlans && service && service.plans.length > 1 ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="odeme-turu">{t("Ödeme türü")}</Label>
              <select
                id="odeme-turu"
                className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
                value={selectedPlan?.name ?? ""}
                onChange={(event) => chooseDirectPlan(event.target.value)}
              >
                {orderedCatalogPlans(service.plans, isStudent).map((plan) => (
                  <option key={plan.id} value={plan.name}>
                    {planLabel(t, plan.name)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          {!isStudent &&
          !custom &&
          service?.plans.some(
            (plan) => plan.isStudent && plan.name === details.planName,
          ) ? (
            <p
              role="status"
              className="text-warning flex items-start gap-2 text-sm text-pretty"
            >
              <GraduationCapIcon
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{t("Bu plan öğrenci doğrulaması ister")}</span>
            </p>
          ) : null}
          <SubscriptionFields
            value={details}
            onChange={setDetails}
            showPlanPrice
            focusPrice={Boolean(selectedPlan && !selectedPlan.checkedAt)}
            hidePlanName={skippedPlans}
            cards={cards}
          />
          {budgetAlertsEnabled ? (
            <BudgetAddWarning
              priceInput={details.priceInput}
              currency={details.currency}
              billingCycle={details.billingCycle}
              isTrial={details.isTrial}
              currentMonthlyMinor={currentMonthlyMinor}
              budgetMinor={monthlyBudgetMinor}
              rates={rates}
            />
          ) : null}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(skippedPlans ? 1 : 2)}
            >
              {t("Geri")}
            </Button>
            <Button type="button" onClick={submit} disabled={pending}>
              {pending ? t("Kaydediliyor…") : t("Kaydet")}
            </Button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-danger text-sm">
          {t(error)}
        </p>
      ) : null}
    </div>
  );
}

function ServiceGrid({
  services,
  owned,
  onSelect,
}: {
  services: CatalogService[];
  owned: Record<string, string>;
  onSelect: (service: CatalogService) => void;
}) {
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {services.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="bg-card ring-foreground/10 hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col items-start gap-3 rounded-xl p-4 text-left ring-1 focus-visible:ring-3 focus-visible:outline-none"
        >
          <ServiceAvatar name={item.name} brandColor={item.brandColor} />
          <span className="font-medium">{t(item.name)}</span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs",
              CATEGORY_TONE_CLASS[
                item.categorySlug as keyof typeof CATEGORY_TONE_CLASS
              ] ?? CATEGORY_TONE_CLASS.diger,
            )}
          >
            {t(item.categoryName)}
          </span>
          {owned[item.id] ? (
            <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
              <CheckIcon className="size-3.5" aria-hidden="true" />
              {t("Zaten kayıtlı")}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
