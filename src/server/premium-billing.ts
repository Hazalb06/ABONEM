import "server-only";

import {
  paidPeriodEndAfterPurchase,
  type BillingIntervalValue,
  type PlanSnapshot,
} from "@/lib/premium";
import { prisma } from "@/server/db";
import { retrieveCheckoutForm } from "@/server/iyzico";

export type CallbackOutcome = "success" | "failed" | "ignored";

function splitName(fullName: string): { name: string; surname: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const name = parts[0] ?? "Abonem";
  const surname = parts.slice(1).join(" ") || "Uye";
  return { name, surname };
}

export function buyerFromUser(user: {
  id: string;
  name: string;
  email: string;
  createdAt?: Date;
}): {
  id: string;
  name: string;
  surname: string;
  email: string;
  registrationDate: string;
} {
  const names = splitName(user.name);
  const created = user.createdAt ?? new Date();
  const registrationDate = created.toISOString().slice(0, 19).replace("T", " ");
  return {
    id: user.id,
    name: names.name,
    surname: names.surname,
    email: user.email,
    registrationDate,
  };
}

/** Callback sonucu iyzico retrieve ile doğrulanır; aynı ödeme ikinci kez yazılmaz. */
export async function completeCheckoutByToken(
  token: string,
): Promise<CallbackOutcome> {
  const checkout = await prisma.paymentCheckout.findUnique({
    where: { token },
    select: {
      id: true,
      userId: true,
      conversationId: true,
      interval: true,
      amountMinor: true,
      status: true,
      paymentId: true,
    },
  });

  if (!checkout) {
    return "ignored";
  }

  if (checkout.status === "SUCCESS") {
    return "success";
  }

  let retrieved;
  try {
    retrieved = await retrieveCheckoutForm({
      token,
      conversationId: checkout.conversationId,
    });
  } catch {
    return "failed";
  }

  if (
    !retrieved.ok ||
    retrieved.conversationId !== checkout.conversationId ||
    retrieved.paidMinor !== checkout.amountMinor ||
    !retrieved.paymentId
  ) {
    if (checkout.status === "PENDING") {
      await prisma.paymentCheckout.updateMany({
        where: { id: checkout.id, status: "PENDING" },
        data: { status: "FAILED" },
      });
    }
    return "failed";
  }

  const paymentId = retrieved.paymentId;
  const now = new Date();
  const interval = checkout.interval as BillingIntervalValue;

  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.paymentCheckout.findUnique({
        where: { id: checkout.id },
        select: { status: true, paymentId: true },
      });
      if (current?.status === "SUCCESS") {
        return;
      }

      const duplicate = await tx.paymentCheckout.findUnique({
        where: { paymentId },
        select: { id: true },
      });
      if (duplicate && duplicate.id !== checkout.id) {
        return;
      }

      // Eşzamanlı iki bildirimden yalnızca biri ödemeyi işler.
      const claimed = await tx.paymentCheckout.updateMany({
        where: { id: checkout.id, status: { not: "SUCCESS" } },
        data: { status: "SUCCESS", paymentId },
      });
      if (claimed.count !== 1) {
        return;
      }

      const currentPlan = await tx.userPlan.findUnique({
        where: { userId: checkout.userId },
        select: {
          plan: true,
          status: true,
          currentPeriodEnd: true,
          provider: true,
        },
      });
      const snapshot: PlanSnapshot = currentPlan ?? {
        plan: "FREE",
        status: "ACTIVE",
        currentPeriodEnd: null,
        provider: null,
      };
      const currentPeriodEnd = paidPeriodEndAfterPurchase(
        interval,
        snapshot,
        now,
      );

      await tx.userPlan.upsert({
        where: { userId: checkout.userId },
        create: {
          userId: checkout.userId,
          plan: "PREMIUM",
          status: "ACTIVE",
          currentPeriodEnd,
          provider: "iyzico",
          providerRef: paymentId,
          interval,
          cancelAtPeriodEnd: false,
        },
        update: {
          plan: "PREMIUM",
          status: "ACTIVE",
          currentPeriodEnd,
          provider: "iyzico",
          providerRef: paymentId,
          interval,
          cancelAtPeriodEnd: false,
        },
      });
    });
  } catch {
    const again = await prisma.paymentCheckout.findUnique({
      where: { id: checkout.id },
      select: { status: true },
    });
    return again?.status === "SUCCESS" ? "success" : "failed";
  }

  return "success";
}
