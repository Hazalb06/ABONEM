"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  MEMBER_NAME_MAX,
  SHARE_MODES,
  splitShares,
} from "@/lib/split";
import { parsePriceInput, subscriptionIdSchema } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { hasFeature } from "@/server/entitlements";
import { requireUser } from "@/server/session";
import { syncBudgetNotification } from "@/server/budget-alerts";

const memberSchema = z.object({
  id: z.string().trim().min(8).max(64).optional(),
  name: z.string().trim().min(1).max(MEMBER_NAME_MAX),
  amount: z.string().trim().max(20).optional(),
  percent: z.coerce.number().int().min(0).max(100).optional(),
});

const saveSchema = z.object({
  subscriptionId: subscriptionIdSchema,
  isShared: z.boolean(),
  shareMode: z.enum(SHARE_MODES),
  ownerPercent: z.coerce.number().int().min(0).max(100).optional(),
  members: z.array(memberSchema).max(19),
});

export type ShareActionState = {
  error?: string;
  success?: string;
};

function refreshSharePages(id: string) {
  revalidatePath(`/abonelikler/${id}`);
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  revalidatePath("/kar-zarar");
  revalidatePath("/analiz");
  revalidatePath("/analiz/oneriler");
  revalidatePath("/takvim");
}

export async function saveSharedSplit(
  input: unknown,
): Promise<ShareActionState> {
  const user = await requireUser();
  if (!(await hasFeature(user, "shared"))) {
    return { error: "Bu özellik Premium ile açılır." };
  }
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Paylaşım bilgilerini kontrol et." };
  }

  const subscription = await prisma.subscription.findFirst({
    where: { id: parsed.data.subscriptionId, userId: user.id },
    select: {
      id: true,
      priceMinor: true,
      sharedMembers: {
        select: { id: true, name: true },
      },
    },
  });
  if (!subscription) {
    return { error: "Abonelik bulunamadı." };
  }

  if (!parsed.data.isShared) {
    await prisma.subscription.updateMany({
      where: { id: subscription.id, userId: user.id },
      data: { isShared: false, shareMode: parsed.data.shareMode },
    });
    refreshSharePages(subscription.id);
    await syncBudgetNotification(user.id);
    return { success: "Paylaşım kapatıldı." };
  }

  const members = parsed.data.members.map((member) => ({
    id: member.id,
    name: member.name,
    amountMinor:
      parsed.data.shareMode === "AMOUNT"
        ? (parsePriceInput(member.amount ?? "") ?? -1)
        : undefined,
    percent: member.percent,
  }));

  const split = splitShares({
    totalMinor: subscription.priceMinor,
    mode: parsed.data.shareMode,
    ownerPercent: parsed.data.ownerPercent,
    members,
  });
  if (!split.ok) {
    return { error: split.error };
  }

  const existingById = new Map(
    subscription.sharedMembers.map((member) => [member.id, member]),
  );
  const existingByName = new Map(
    subscription.sharedMembers.map((member) => [
      member.name.toLocaleLowerCase("tr-TR"),
      member,
    ]),
  );

  await prisma.$transaction(async (tx) => {
    await tx.subscription.updateMany({
      where: { id: subscription.id, userId: user.id },
      data: { isShared: true, shareMode: parsed.data.shareMode },
    });

    const keepIds: string[] = [];
    for (const [index, member] of split.members.entries()) {
      const requestedId = members[index]?.id;
      const existing =
        (requestedId ? existingById.get(requestedId) : undefined) ??
        existingByName.get(member.name.toLocaleLowerCase("tr-TR"));

      if (existing) {
        await tx.sharedMember.update({
          where: { id: existing.id },
          data: {
            name: member.name,
            shareMinor: member.shareMinor,
            sharePercent: member.percent,
          },
        });
        keepIds.push(existing.id);
        existingById.delete(existing.id);
        existingByName.delete(existing.name.toLocaleLowerCase("tr-TR"));
      } else {
        const created = await tx.sharedMember.create({
          data: {
            subscriptionId: subscription.id,
            name: member.name,
            shareMinor: member.shareMinor,
            sharePercent: member.percent,
          },
          select: { id: true },
        });
        keepIds.push(created.id);
      }
    }

    await tx.sharedMember.deleteMany({
      where: {
        subscriptionId: subscription.id,
        ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
      },
    });
  });

  refreshSharePages(subscription.id);
  await syncBudgetNotification(user.id);
  return { success: "Paylaşım kaydedildi." };
}

export async function setMemberPaid(
  memberId: string,
  paid: boolean,
): Promise<ShareActionState> {
  const user = await requireUser();
  if (!(await hasFeature(user, "shared"))) {
    return { error: "Bu özellik Premium ile açılır." };
  }
  const id = z.string().trim().min(8).max(64).safeParse(memberId);
  const paidFlag = z.boolean().safeParse(paid);
  if (!id.success || !paidFlag.success) {
    return { error: "Üye bulunamadı." };
  }

  const member = await prisma.sharedMember.findFirst({
    where: {
      id: id.data,
      subscription: { userId: user.id },
    },
    select: {
      id: true,
      subscriptionId: true,
      subscription: { select: { nextRenewalDate: true } },
    },
  });
  if (!member) {
    return { error: "Üye bulunamadı." };
  }

  await prisma.sharedMemberPayment.upsert({
    where: {
      memberId_periodDate: {
        memberId: member.id,
        periodDate: member.subscription.nextRenewalDate,
      },
    },
    create: {
      memberId: member.id,
      periodDate: member.subscription.nextRenewalDate,
      isPaid: paidFlag.data,
    },
    update: { isPaid: paidFlag.data },
  });

  refreshSharePages(member.subscriptionId);
  return {
    success: paidFlag.data
      ? "Ödendi olarak işaretlendi."
      : "Ödenmedi olarak işaretlendi.",
  };
}
