"use server";

import { revalidatePath } from "next/cache";

import {
  canRevokeAdminGift,
  giftGrantKind,
  giftGrantSchema,
  giftRevokeSchema,
  planAfterAdminGift,
  planAfterAdminGiftRevoke,
} from "@/lib/admin-gift";
import { ADMIN_GIFT_LIMIT, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { prisma } from "@/server/db";
import { findUserByEmailForAdmin } from "@/server/queries/admin-gift";
import { consumeRateLimit } from "@/server/rate-limit";
import { requireAdmin } from "@/server/session";

export type AdminGiftState = {
  error?: string;
  success?: string;
};

function refreshGiftPages() {
  revalidatePath("/yonetim/premium");
  revalidatePath("/profil");
  revalidatePath("/premium");
  revalidatePath("/panel");
}

async function guardAdminGift() {
  const admin = await requireAdmin();
  if (
    !(await consumeRateLimit(
      `admin-gift:${admin.id}`,
      ADMIN_GIFT_LIMIT.max,
      ADMIN_GIFT_LIMIT.windowMs,
    ))
  ) {
    return { admin: null, error: RATE_LIMIT_MESSAGE };
  }
  return { admin, error: null };
}

export async function grantGiftPremium(
  _prev: AdminGiftState,
  formData: FormData,
): Promise<AdminGiftState> {
  const gate = await guardAdminGift();
  if (!gate.admin) {
    return { error: gate.error ?? RATE_LIMIT_MESSAGE };
  }

  const parsed = giftGrantSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    duration: String(formData.get("duration") ?? ""),
  });
  if (!parsed.success) {
    return { error: "E-posta adresini ve süreyi kontrol et." };
  }

  const recipient = await findUserByEmailForAdmin(parsed.data.email);
  if (!recipient) {
    return { error: "Bu e-posta ile kayıtlı kullanıcı yok." };
  }

  const snapshot = {
    plan: recipient.plan?.plan ?? "FREE",
    status: recipient.plan?.status ?? "ACTIVE",
    currentPeriodEnd: recipient.plan?.currentPeriodEnd ?? null,
    provider: recipient.plan?.provider ?? null,
    providerRef: recipient.plan?.providerRef ?? null,
    interval: recipient.plan?.interval ?? null,
    cancelAtPeriodEnd: recipient.plan?.cancelAtPeriodEnd ?? false,
  };
  const now = new Date();
  const next = planAfterAdminGift(snapshot, parsed.data.duration, now);
  const kind = giftGrantKind(snapshot, now);

  await prisma.$transaction(async (tx) => {
    await tx.userPlan.upsert({
      where: { userId: recipient.id },
      create: {
        userId: recipient.id,
        ...next,
      },
      update: next,
    });
    await tx.premiumGiftGrant.create({
      data: {
        recipientId: recipient.id,
        grantedById: gate.admin.id,
        duration: parsed.data.duration,
        periodEnd: next.currentPeriodEnd,
        kind,
      },
    });
  });

  refreshGiftPages();
  return {
    success:
      kind === "EXTEND_PAID"
        ? "Ödemeli Premium süresi uzatıldı."
        : "Premium verildi.",
  };
}

export async function revokeGiftPremium(
  _prev: AdminGiftState,
  formData: FormData,
): Promise<AdminGiftState> {
  const gate = await guardAdminGift();
  if (!gate.admin) {
    return { error: gate.error ?? RATE_LIMIT_MESSAGE };
  }

  const parsed = giftRevokeSchema.safeParse({
    email: String(formData.get("email") ?? ""),
  });
  if (!parsed.success) {
    return { error: "E-posta adresini kontrol et." };
  }

  const recipient = await findUserByEmailForAdmin(parsed.data.email);
  if (!recipient) {
    return { error: "Bu e-posta ile kayıtlı kullanıcı yok." };
  }

  const snapshot = {
    plan: recipient.plan?.plan ?? "FREE",
    status: recipient.plan?.status ?? "ACTIVE",
    currentPeriodEnd: recipient.plan?.currentPeriodEnd ?? null,
    provider: recipient.plan?.provider ?? null,
    providerRef: recipient.plan?.providerRef ?? null,
    interval: recipient.plan?.interval ?? null,
    cancelAtPeriodEnd: recipient.plan?.cancelAtPeriodEnd ?? false,
  };

  if (!canRevokeAdminGift(snapshot)) {
    return { error: "Ödemeli Premium geri alınamaz." };
  }

  const revoked = planAfterAdminGiftRevoke();
  await prisma.$transaction(async (tx) => {
    await tx.userPlan.update({
      where: { userId: recipient.id },
      data: revoked,
    });
    await tx.premiumGiftGrant.updateMany({
      where: {
        recipientId: recipient.id,
        kind: "GIFT",
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
        revokedById: gate.admin.id,
      },
    });
  });

  refreshGiftPages();
  return { success: "Hediye Premium geri alındı." };
}

