"use server";

import { revalidatePath } from "next/cache";

import { parseBudgetToMinor } from "@/lib/auth-rules";
import { PRICE_MINOR_MAX } from "@/lib/money";
import { prisma } from "@/server/db";
import { requireUser } from "@/server/session";

export type SalaryState = {
  error?: string;
  success?: string;
};

export async function saveMonthlySalary(
  _prev: SalaryState,
  formData: FormData,
): Promise<SalaryState> {
  const user = await requireUser();
  const raw = String(formData.get("monthlySalary") ?? "").trim();

  if (!raw) {
    await prisma.userSettings.updateMany({
      where: { userId: user.id },
      data: { monthlySalaryMinor: null },
    });
    revalidatePath("/profil");
    revalidatePath("/abonelikler");
    revalidatePath("/panel");
    return { success: "Maaş silindi." };
  }

  const salaryMinor = parseBudgetToMinor(raw);
  if (salaryMinor === null || salaryMinor < 0 || salaryMinor > PRICE_MINOR_MAX) {
    return { error: "Maaşı 25.000,00 gibi yaz." };
  }

  await prisma.userSettings.updateMany({
    where: { userId: user.id },
    data: { monthlySalaryMinor: salaryMinor === 0 ? null : salaryMinor },
  });
  revalidatePath("/profil");
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  return { success: "Maaş kaydedildi." };
}

export async function deleteMonthlySalary(): Promise<SalaryState> {
  const user = await requireUser();
  await prisma.userSettings.updateMany({
    where: { userId: user.id },
    data: { monthlySalaryMinor: null },
  });
  revalidatePath("/profil");
  revalidatePath("/abonelikler");
  revalidatePath("/panel");
  return { success: "Maaş silindi." };
}

export async function saveMoneySound(
  _prev: SalaryState,
  formData: FormData,
): Promise<SalaryState> {
  const user = await requireUser();
  const playMoneySound = formData.get("playMoneySound") === "on";
  await prisma.userSettings.updateMany({
    where: { userId: user.id },
    data: { playMoneySound },
  });
  revalidatePath("/profil");
  revalidatePath("/abonelikler/ekle");
  return { success: "Ses tercihin kaydedildi." };
}
