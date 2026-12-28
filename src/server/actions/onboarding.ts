"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { parseBudgetToMinor } from "@/lib/auth-rules";
import { CURRENCY_CODES } from "@/lib/calc";
import { PRICE_MINOR_MAX } from "@/lib/money";
import { prisma } from "@/server/db";
import { requireUser } from "@/server/session";
import { getLocale, saveUserLocale } from "@/server/i18n";
import { syncBudgetNotification } from "@/server/budget-alerts";
import { awardBadge } from "@/server/badges";

const onboardingSchema = z.object({
  defaultCurrency: z.enum(CURRENCY_CODES),
  monthlyBudget: z.string().max(20).optional(),
  student: z.enum(["yes", "no", "skip"]),
});

export type OnboardingState = {
  error?: string;
};

export async function saveOnboarding(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const user = await requireUser();
  const parsed = onboardingSchema.safeParse({
    defaultCurrency: formData.get("defaultCurrency"),
    monthlyBudget: String(formData.get("monthlyBudget") ?? ""),
    student: formData.get("student") ?? "skip",
  });

  if (!parsed.success) {
    return { error: "Para birimini kontrol edip tekrar dene." };
  }

  const budgetInput = parsed.data.monthlyBudget ?? "";
  const monthlyBudgetMinor = parseBudgetToMinor(budgetInput);

  if (budgetInput.trim() && monthlyBudgetMinor === null) {
    return { error: "Aylık bütçeyi 1.500,00 gibi yaz." };
  }

  if (
    monthlyBudgetMinor !== null &&
    (monthlyBudgetMinor < 0 || monthlyBudgetMinor > PRICE_MINOR_MAX)
  ) {
    return { error: "Aylık bütçe izin verilen aralığın dışında." };
  }

  await prisma.userSettings.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      defaultCurrency: parsed.data.defaultCurrency,
      monthlyBudgetMinor,
      isStudent: parsed.data.student === "yes",
    },
    update: {
      defaultCurrency: parsed.data.defaultCurrency,
      monthlyBudgetMinor,
      ...(parsed.data.student === "skip"
        ? {}
        : { isStudent: parsed.data.student === "yes" }),
    },
  });

  await saveUserLocale(user.id, await getLocale());
  await syncBudgetNotification(user.id);
  if ((monthlyBudgetMinor ?? 0) > 0) {
    await awardBadge(user.id, "butce-bekcisi");
  }

  revalidatePath("/panel");
  revalidatePath("/profil");
  revalidatePath("/abonelikler/ekle");
  redirect("/panel");
}
