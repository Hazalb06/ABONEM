import type { Metadata } from "next";
import { Suspense } from "react";

import { DeleteAccountDialog } from "@/components/features/auth/delete-account-dialog";
import { ProfileForm } from "@/components/features/auth/profile-form";
import { SignOutButton } from "@/components/features/auth/sign-out-button";
import { ColorblindToggle } from "@/components/features/colorblind-toggle";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { formatDate, formatMoney } from "@/lib/format";
import { getUserSettings } from "@/server/queries/settings";
import { PremiumManage } from "@/components/features/premium/premium-manage";
import { isPremiumActive } from "@/lib/premium";
import { getUserPlan } from "@/server/entitlements";
import { getUserRole, requireUser } from "@/server/session";
import { getT } from "@/server/i18n";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Profil") };
}

function budgetInput(amountMinor: number | null | undefined): string {
  if (amountMinor === null || amountMinor === undefined) {
    return "";
  }

  return formatMoney(amountMinor, "TRY").replace(" ₺", "");
}

async function ProfileContent() {
  const t = await getT();
  const user = await requireUser();
  const [settings, role, plan] = await Promise.all([
    getUserSettings(user.id),
    getUserRole(user.id),
    getUserPlan(user.id),
  ]);
  const premiumActive = isPremiumActive(plan);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Profil")}
        description={t("Adın, tercihlerin ve hesap işlemlerin.")}
        action={<SignOutButton />}
      />
      <ProfileForm
        name={user.name}
        email={user.email}
        defaultCurrency={settings?.defaultCurrency ?? "TRY"}
        monthlyBudget={budgetInput(settings?.monthlyBudgetMinor)}
        notifyRenewals={settings?.notifyRenewals ?? true}
        notifyPriceChanges={settings?.notifyPriceChanges ?? true}
        notifyEmail={settings?.notifyEmail ?? true}
        reminderDaysBefore={settings?.reminderDaysBefore ?? 3}
        isStudent={settings?.isStudent ?? false}
        countOwnShareOnly={settings?.countOwnShareOnly ?? true}
      />
      <PremiumManage
        premiumActive={premiumActive}
        trial={plan.status === "TRIALING"}
        periodEndLabel={
          plan.currentPeriodEnd ? formatDate(plan.currentPeriodEnd, t.locale) : null
        }
        cancelAtPeriodEnd={plan.cancelAtPeriodEnd}
      />
      {role === "ADMIN" ? (
        <Link href="/yonetim/katalog" className={buttonVariants({ variant: "outline" })}>
          {t("Katalog yönetimi")}
        </Link>
      ) : null}
      <ColorblindToggle />
      <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Hesabı sil")}</h2>
        <p className="text-muted-foreground text-sm text-pretty">
          {t("Hesabını silersen tüm verilerin kalıcı olarak kalkar.")}
        </p>
        <DeleteAccountDialog email={user.email} />
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ProfileContent />
    </Suspense>
  );
}
