"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  canStartPaidCheckout,
  isPremiumActive,
  isVerifiedStudentEmail,
  premiumPriceMinor,
  trialEndFrom,
} from "@/lib/premium";
import { prisma } from "@/server/db";
import { getUserPlan, hasFeature } from "@/server/entitlements";
import {
  appBaseUrl,
  hasIyzicoKeys,
  initializeCheckoutForm,
  isDemoMode,
} from "@/server/iyzico";
import { buyerFromUser } from "@/server/premium-billing";
import { requireUser } from "@/server/session";
import { RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { consumeRateLimit } from "@/server/rate-limit";

export type PremiumActionState = {
  error?: string;
  success?: string;
};

const intervalSchema = z.enum(["MONTHLY", "YEARLY"]);

function refreshPremiumPages() {
  revalidatePath("/premium");
  revalidatePath("/profil");
  revalidatePath("/panel");
  revalidatePath("/abonelikler");
}

async function clientIp(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || headerStore.get("x-real-ip") || "127.0.0.1";
}

export async function startPremiumTrial(): Promise<PremiumActionState> {
  const user = await requireUser();
  const plan = await getUserPlan(user.id);

  if (isPremiumActive(plan)) {
    return { error: "Zaten Premium'sun." };
  }

  if (plan.trialUsed) {
    return { error: "Deneme ikinci kez başlatılamaz." };
  }

  const updated = await prisma.userPlan.updateMany({
    where: { userId: user.id, trialUsed: false },
    data: {
      plan: "PREMIUM",
      status: "TRIALING",
      currentPeriodEnd: trialEndFrom(new Date()),
      provider: "trial",
      providerRef: `trial-${user.id}`,
      interval: null,
      cancelAtPeriodEnd: false,
      trialUsed: true,
    },
  });

  if (updated.count === 0) {
    return { error: "Deneme ikinci kez başlatılamaz." };
  }

  refreshPremiumPages();
  return { success: "Deneme başladı." };
}

export async function startPremiumCheckout(
  intervalInput: unknown,
): Promise<PremiumActionState> {
  const user = await requireUser();
  const parsed = intervalSchema.safeParse(intervalInput);
  if (!parsed.success) {
    return { error: "Ödeme başlatılamadı." };
  }

  if (!hasIyzicoKeys()) {
    return { error: "Ödeme şu an açılamıyor. Daha sonra tekrar dene." };
  }

  if (!(await consumeRateLimit(`checkout:${user.id}`, 5, 60_000))) {
    return { error: RATE_LIMIT_MESSAGE };
  }

  const plan = await getUserPlan(user.id);
  if (!canStartPaidCheckout(plan)) {
    return {
      error: "Ücretli Premium'un devam ediyor. İkinci ödeme başlatılamaz.",
    };
  }

  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      createdAt: true,
    },
  });
  if (!account) {
    return { error: "Ödeme başlatılamadı." };
  }

  const studentDiscount = isVerifiedStudentEmail(
    account.email,
    account.emailVerified,
  );
  const amountMinor = premiumPriceMinor(parsed.data, studentDiscount);
  const conversationId = `prem-${randomBytes(12).toString("hex")}`;

  const checkout = await prisma.paymentCheckout.create({
    data: {
      userId: user.id,
      conversationId,
      interval: parsed.data,
      amountMinor,
      studentDiscount,
    },
    select: { id: true },
  });

  let paymentPageUrl: string;
  try {
    const initialized = await initializeCheckoutForm({
      conversationId,
      amountMinor,
      callbackUrl: `${appBaseUrl()}/api/odeme/iyzico`,
      basketId: checkout.id,
      buyer: {
        ...buyerFromUser(account),
        ip: await clientIp(),
      },
      itemName:
        parsed.data === "YEARLY" ? "Abonem Premium yıllık" : "Abonem Premium aylık",
    });

    await prisma.paymentCheckout.update({
      where: { id: checkout.id },
      data: { token: initialized.token },
    });
    paymentPageUrl = initialized.paymentPageUrl;
  } catch {
    await prisma.paymentCheckout.update({
      where: { id: checkout.id },
      data: { status: "FAILED" },
    });
    return { error: "Ödeme başlatılamadı." };
  }

  redirect(paymentPageUrl);
}

export async function cancelPremiumAtPeriodEnd(): Promise<PremiumActionState> {
  const user = await requireUser();
  const plan = await getUserPlan(user.id);

  if (!isPremiumActive(plan)) {
    return { error: "İptal edilecek Premium yok." };
  }

  await prisma.userPlan.update({
    where: { userId: user.id },
    data: { cancelAtPeriodEnd: true },
  });

  refreshPremiumPages();
  return { success: "Premium iptali kaydedildi." };
}

export async function activateDemoPremium(): Promise<PremiumActionState> {
  const user = await requireUser();
  if (!isDemoMode()) {
    return { error: "Demo modu kapalı." };
  }

  const now = new Date();
  await prisma.userPlan.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      plan: "PREMIUM",
      status: "ACTIVE",
      currentPeriodEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      provider: "demo",
      providerRef: `demo-${user.id}-${now.getTime()}`,
      interval: "MONTHLY",
      cancelAtPeriodEnd: false,
    },
    update: {
      plan: "PREMIUM",
      status: "ACTIVE",
      currentPeriodEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      provider: "demo",
      providerRef: `demo-${user.id}-${now.getTime()}`,
      interval: "MONTHLY",
      cancelAtPeriodEnd: false,
    },
  });

  refreshPremiumPages();
  return { success: "Demo Premium açıldı." };
}

/** Ücretsiz kullanıcının doğrudan çağırdığı Premium işlemi kilitlenir. */
export async function probeSharedFeature(): Promise<PremiumActionState> {
  const user = await requireUser();
  if (!(await hasFeature(user, "shared"))) {
    return { error: "Bu özellik Premium ile açılır." };
  }

  return { success: "Paylaşım açık." };
}
