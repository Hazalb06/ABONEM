import type { Metadata } from "next";
import { Suspense } from "react";

import { DeleteAccountDialog } from "@/components/features/auth/delete-account-dialog";
import { ProfileForm } from "@/components/features/auth/profile-form";
import { SignOutButton } from "@/components/features/auth/sign-out-button";
import { VerifyEmailButton } from "@/components/features/auth/verify-email-button";
import { ColorblindToggle } from "@/components/features/colorblind-toggle";
import { PushToggle } from "@/components/features/pwa/push-toggle";
import { vapidPublicKey } from "@/lib/push";
import { canSendPush } from "@/server/push";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { formatDate, formatMoney } from "@/lib/format";
import { getUserSettings } from "@/server/queries/settings";
import { PremiumManage } from "@/components/features/premium/premium-manage";
import { SalaryForm } from "@/components/features/auth/salary-form";
import { MoneySoundToggle } from "@/components/features/auth/money-sound-toggle";
import { InviteCard } from "@/components/features/invite/invite-card";
import { BadgeList } from "@/components/features/badges/badge-list";
import { getOwnMoneySound, getOwnSalaryMinor } from "@/server/queries/salary";
import { getInviteSummary } from "@/server/invite";
import { listOwnBadges } from "@/server/badges";
import { salaryIsUsable } from "@/lib/salary";
import { isPremiumActive } from "@/lib/premium";
import { getUserPlan } from "@/server/entitlements";
import { isAccountDeleteSessionFresh } from "@/lib/account-delete";
import { shouldShowVerifyEmailButton } from "@/lib/email-verification";
import { prisma } from "@/server/db";
import { getSession, getUserRole } from "@/server/session";
import { getT } from "@/server/i18n";
import Link from "next/link";
import { redirect } from "next/navigation";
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

function googleEnabled(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
}

async function ProfileContent() {
  const t = await getT();
  const session = await getSession();
  if (!session) {
    redirect("/giris");
  }
  const user = session.user;
  const [settings, role, plan, credential, salaryMinor, playMoneySound, invite, badges] =
    await Promise.all([
      getUserSettings(user.id),
      getUserRole(user.id),
      getUserPlan(user.id),
      prisma.account.findFirst({
        where: {
          userId: user.id,
          providerId: "credential",
          password: { not: null },
        },
        select: { id: true },
      }),
      getOwnSalaryMinor(user.id),
      getOwnMoneySound(user.id),
      getInviteSummary(user.id),
      listOwnBadges(user.id),
    ]);
  const salaryInput = salaryIsUsable(salaryMinor)
    ? formatMoney(
        salaryMinor,
        settings?.defaultCurrency ?? "TRY",
        t.locale,
      ).replace(/[^\d.,]/g, "")
    : "";
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  const premiumActive = isPremiumActive(plan);
  const pushKey = canSendPush() ? vapidPublicKey() : null;
  const pushRecords = pushKey
    ? await prisma.pushSubscription.findMany({
        where: { userId: user.id },
        select: { endpoint: true },
      })
    : [];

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
      {pushKey ? (
        <PushToggle
          vapidPublicKey={pushKey}
          registeredEndpoints={pushRecords.map((record) => record.endpoint)}
        />
      ) : null}
      {shouldShowVerifyEmailButton(user.emailVerified) ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
          <h2 className="text-lg font-semibold">{t("E-posta doğrulama")}</h2>
          <p className="text-muted-foreground text-sm text-pretty">
            {t("E-postan henüz doğrulanmadı. Öğrenci indirimi için doğrula.")}
          </p>
          <VerifyEmailButton email={user.email} />
        </section>
      ) : (
        <p className="text-success text-sm">{t("E-postan doğrulandı.")}</p>
      )}
      <SalaryForm salaryInput={salaryInput} />
      <MoneySoundToggle enabled={playMoneySound} />
      <InviteCard
        code={invite.code}
        rewardedCount={invite.rewardedCount}
        appUrl={appUrl}
      />
      <BadgeList badges={badges} />
      <PremiumManage
        premiumActive={premiumActive}
        trial={plan.status === "TRIALING"}
        periodEndLabel={
          plan.currentPeriodEnd
            ? formatDate(plan.currentPeriodEnd, t.locale)
            : null
        }
        cancelAtPeriodEnd={plan.cancelAtPeriodEnd}
      />
      {role === "ADMIN" ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
          <h2 className="text-lg font-semibold">{t("Yönetim")}</h2>
          <Link
            href="/yonetim/katalog"
            className={buttonVariants({ variant: "outline" })}
          >
            {t("Katalog yönetimi")}
          </Link>
          <Link
            href="/yonetim/premium"
            className={buttonVariants({ variant: "outline" })}
          >
            {t("Premium yönetimi")}
          </Link>
        </section>
      ) : null}
      <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Verilerimi indir")}</h2>
        <p className="text-muted-foreground text-sm text-pretty">
          {t(
            "KVKK kapsamında tüm verini JSON olarak indirebilirsin. Şifre ve oturum bilgisi dosyaya girmez.",
          )}
        </p>
        <a
          href="/api/disa-aktar/json"
          className={buttonVariants({ variant: "outline" })}
        >
          {t("Tüm verimi indir (JSON)")}
        </a>
        {premiumActive ? (
          <a
            href="/api/disa-aktar/csv"
            className={buttonVariants({ variant: "outline" })}
          >
            {t("Abonelikleri CSV indir")}
          </a>
        ) : (
          <p className="text-muted-foreground text-sm">
            {t("CSV dışa aktarma Premium ile açılır.")}
          </p>
        )}
      </section>
      <Link href="/kartlar" className={buttonVariants({ variant: "outline" })}>
        {t("Kartlar")}
      </Link>
      <ColorblindToggle />
      <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Oturum")}</h2>
        <SignOutButton />
      </section>
      <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Hesabı sil")}</h2>
        <p className="text-muted-foreground text-sm text-pretty">
          {t("Hesabını silersen tüm verilerin kalıcı olarak kalkar.")}
        </p>
        <DeleteAccountDialog
          email={user.email}
          hasPassword={Boolean(credential)}
          sessionFresh={isAccountDeleteSessionFresh(
            new Date(session.session.createdAt),
          )}
          googleEnabled={googleEnabled()}
        />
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
