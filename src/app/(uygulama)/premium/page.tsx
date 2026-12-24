import type { Metadata } from "next";
import { Suspense } from "react";

import { PremiumCheckout } from "@/components/features/premium/premium-checkout";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import {
  isPaidPremiumActive,
  isPremiumActive,
  isVerifiedStudentEmail,
  premiumPriceMinor,
} from "@/lib/premium";
import { getUserPlan } from "@/server/entitlements";
import { hasIyzicoKeys, isDemoMode } from "@/server/iyzico";
import { getT } from "@/server/i18n";
import { prisma } from "@/server/db";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Premium") };
}

const rows = [
  { label: "Abonelik sayısı", free: "5 abonelik", premium: "Sınırsız" },
  { label: "Abonelik ekleme ve takip", free: true, premium: true },
  { label: "Paylaşılan abonelik", free: false, premium: true },
  { label: "Bütçe uyarıları", free: false, premium: true },
  { label: "Yapay zekâ önerileri", free: false, premium: true },
  { label: "Tasarruf raporu", free: false, premium: true },
  { label: "Dışa aktarma", free: false, premium: true },
] as const;

async function PremiumContent() {
  const t = await getT();
  const user = await requireUser();
  const [plan, account] = await Promise.all([
    getUserPlan(user.id),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { email: true, emailVerified: true },
    }),
  ]);

  const studentDiscount = isVerifiedStudentEmail(
    account?.email ?? user.email,
    account?.emailVerified ?? false,
  );
  const premiumActive = isPremiumActive(plan);
  const paidPremiumActive = isPaidPremiumActive(plan);
  const trialActive = premiumActive && plan.status === "TRIALING";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Premium")}
        description={t(
          "Aylık veya yıllık plan seç. Kilitli özellikler gizlenmez, önizlemesi durur.",
        )}
      />

      <PremiumCheckout
        monthlyMinor={premiumPriceMinor("MONTHLY", studentDiscount)}
        yearlyMinor={premiumPriceMinor("YEARLY", studentDiscount)}
        studentDiscount={studentDiscount}
        trialUsed={plan.trialUsed}
        premiumActive={premiumActive}
        paidPremiumActive={paidPremiumActive}
        trialActive={trialActive}
        demoMode={isDemoMode()}
        paymentsReady={hasIyzicoKeys()}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("Özellik karşılaştırması")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-80 text-left text-sm">
            <thead>
              <tr className="border-border border-b">
                <th className="py-2 pr-3 font-medium">{t("Özellik")}</th>
                <th className="py-2 pr-3 font-medium">{t("Ücretsiz")}</th>
                <th className="py-2 font-medium">{t("Premium")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-border border-b">
                  <td className="py-2 pr-3">
                    {row.label === "Abonelik sayısı"
                      ? t("Abonelik sayısı")
                      : t(row.label)}
                  </td>
                  <td className="py-2 pr-3">
                    {row.free === "5 abonelik"
                      ? t("5 abonelik")
                      : row.free
                        ? t("Var")
                        : t("Yok")}
                  </td>
                  <td className="py-2">
                    {row.premium === "Sınırsız"
                      ? t("Sınırsız")
                      : row.premium
                        ? t("Var")
                        : t("Yok")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function PremiumPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PremiumContent />
    </Suspense>
  );
}
