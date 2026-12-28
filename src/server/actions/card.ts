"use server";

import { revalidatePath } from "next/cache";

import {
  cardIdSchema,
  cardWriteSchema,
  parseExpiryMonth,
} from "@/lib/card";
import { firstZodError } from "@/lib/subscription";
import { prisma } from "@/server/db";
import { requireUser } from "@/server/session";

export type CardActionState = {
  error?: string;
  success?: string;
  id?: string;
};

function refreshCardPages(id?: string) {
  revalidatePath("/kartlar");
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  if (id) {
    revalidatePath(`/kartlar/${id}`);
  }
}

export async function createCard(input: unknown): Promise<CardActionState> {
  const user = await requireUser();
  const parsed = cardWriteSchema.safeParse(input);
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const expiryMonth = parseExpiryMonth(parsed.data.expiryMonth);
  if (!expiryMonth) {
    return { error: "Son kullanma ayını AA.YYYY gibi yaz." };
  }

  const created = await prisma.paymentCard.create({
    data: {
      userId: user.id,
      name: parsed.data.name,
      expiryMonth,
    },
    select: { id: true },
  });

  refreshCardPages(created.id);
  return { success: "Kart kaydedildi.", id: created.id };
}

export async function updateCard(
  id: string,
  input: unknown,
): Promise<CardActionState> {
  const user = await requireUser();
  const parsedId = cardIdSchema.safeParse(id);
  const parsed = cardWriteSchema.safeParse(input);
  if (!parsedId.success) {
    return { error: "Kart bulunamadı." };
  }
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const expiryMonth = parseExpiryMonth(parsed.data.expiryMonth);
  if (!expiryMonth) {
    return { error: "Son kullanma ayını AA.YYYY gibi yaz." };
  }

  const result = await prisma.paymentCard.updateMany({
    where: { id: parsedId.data, userId: user.id },
    data: { name: parsed.data.name, expiryMonth },
  });
  if (result.count === 0) {
    return { error: "Kart bulunamadı." };
  }

  refreshCardPages(parsedId.data);
  return { success: "Kart güncellendi." };
}

export async function deleteCard(id: string): Promise<CardActionState> {
  const user = await requireUser();
  const parsedId = cardIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { error: "Kart bulunamadı." };
  }

  const existing = await prisma.paymentCard.findFirst({
    where: { id: parsedId.data, userId: user.id },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Kart bulunamadı." };
  }

  await prisma.$transaction([
    prisma.subscription.updateMany({
      where: { userId: user.id, paymentCardId: existing.id },
      data: { paymentCardId: null },
    }),
    prisma.paymentCard.deleteMany({
      where: { id: existing.id, userId: user.id },
    }),
  ]);

  refreshCardPages();
  return { success: "Kart silindi. Bağlı ödemeler duruyor." };
}
