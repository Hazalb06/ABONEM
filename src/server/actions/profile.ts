"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { accountDeleteGate } from "@/lib/account-delete";
import { normalizeEmail, parseBudgetToMinor } from "@/lib/auth-rules";
import { CURRENCY_CODES, toBase, type CurrencyCode } from "@/lib/calc";
import { PRICE_MINOR_MAX } from "@/lib/money";
import { auth } from "@/server/auth";
import { prisma } from "@/server/db";
import { getUserFxRates } from "@/server/queries/fx";
import { getUserSettings } from "@/server/queries/settings";
import { getSession, requireUser } from "@/server/session";
import { syncBudgetNotification } from "@/server/budget-alerts";
import { awardBadge } from "@/server/badges";
import { RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { consumeRateLimit } from "@/server/rate-limit";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ad en az 2 karakter olmalı.")
    .max(80, "Ad en fazla 80 karakter olabilir."),
  defaultCurrency: z.enum(CURRENCY_CODES),
  monthlyBudget: z.string().max(20),
  notifyRenewals: z.boolean(),
  notifyPriceChanges: z.boolean(),
  notifyEmail: z.boolean(),
  reminderDaysBefore: z.coerce
    .number()
    .int()
    .refine((value) => value === 1 || value === 3 || value === 7, {
      message: "Hatırlatma 1, 3 veya 7 gün önce olmalı.",
    }),
  isStudent: z.boolean(),
  countOwnShareOnly: z.boolean(),
});

export type ProfileState = {
  error?: string;
  success?: string;
};

/** Para birimi değişip bütçeye dokunulmadıysa bütçe de yeni birime çevrilir. */
async function budgetInCurrency(
  userId: string,
  budgetMinor: number | null,
  currency: CurrencyCode,
): Promise<number | null> {
  const settings = await getUserSettings(userId);
  if (
    budgetMinor === null ||
    !settings ||
    settings.defaultCurrency === currency ||
    settings.monthlyBudgetMinor !== budgetMinor
  ) {
    return budgetMinor;
  }

  const rates = await getUserFxRates(userId);
  const converted = toBase(budgetMinor, settings.defaultCurrency, {
    ...rates,
    base: currency,
  });
  return converted !== null && converted <= PRICE_MINOR_MAX
    ? converted
    : budgetMinor;
}

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    defaultCurrency: formData.get("defaultCurrency"),
    monthlyBudget: String(formData.get("monthlyBudget") ?? ""),
    notifyRenewals: formData.get("notifyRenewals") === "on",
    notifyPriceChanges: formData.get("notifyPriceChanges") === "on",
    notifyEmail: formData.get("notifyEmail") === "on",
    reminderDaysBefore: formData.get("reminderDaysBefore"),
    isStudent: formData.get("isStudent") === "on",
    countOwnShareOnly: formData.get("countOwnShareOnly") === "on",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol et.",
    };
  }

  const typedBudgetMinor = parseBudgetToMinor(parsed.data.monthlyBudget);
  if (parsed.data.monthlyBudget.trim() && typedBudgetMinor === null) {
    return { error: "Aylık bütçeyi 1.500,00 gibi yaz." };
  }
  if (
    typedBudgetMinor !== null &&
    (typedBudgetMinor < 0 || typedBudgetMinor > PRICE_MINOR_MAX)
  ) {
    return { error: "Aylık bütçe izin verilen aralığın dışında." };
  }

  const monthlyBudgetMinor = await budgetInCurrency(
    user.id,
    typedBudgetMinor,
    parsed.data.defaultCurrency,
  );
  const settingsBefore = await getUserSettings(user.id);
  let monthlySalaryMinor = settingsBefore
    ? (
        await prisma.userSettings.findUnique({
          where: { userId: user.id },
          select: { monthlySalaryMinor: true },
        })
      )?.monthlySalaryMinor ?? null
    : null;
  if (
    monthlySalaryMinor !== null &&
    settingsBefore &&
    settingsBefore.defaultCurrency !== parsed.data.defaultCurrency
  ) {
    const rates = await getUserFxRates(user.id);
    const converted = toBase(monthlySalaryMinor, settingsBefore.defaultCurrency, {
      ...rates,
      base: parsed.data.defaultCurrency,
    });
    if (converted !== null && converted <= PRICE_MINOR_MAX) {
      monthlySalaryMinor = converted;
    }
  }

  await auth.api.updateUser({
    body: { name: parsed.data.name },
    headers: await headers(),
  });

  await prisma.userSettings.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      defaultCurrency: parsed.data.defaultCurrency,
      monthlyBudgetMinor,
      notifyRenewals: parsed.data.notifyRenewals,
      notifyPriceChanges: parsed.data.notifyPriceChanges,
      notifyEmail: parsed.data.notifyEmail,
      reminderDaysBefore: parsed.data.reminderDaysBefore,
      isStudent: parsed.data.isStudent,
      countOwnShareOnly: parsed.data.countOwnShareOnly,
      monthlySalaryMinor,
    },
    update: {
      defaultCurrency: parsed.data.defaultCurrency,
      monthlyBudgetMinor,
      notifyRenewals: parsed.data.notifyRenewals,
      notifyPriceChanges: parsed.data.notifyPriceChanges,
      notifyEmail: parsed.data.notifyEmail,
      reminderDaysBefore: parsed.data.reminderDaysBefore,
      isStudent: parsed.data.isStudent,
      countOwnShareOnly: parsed.data.countOwnShareOnly,
      monthlySalaryMinor,
    },
  });

  await syncBudgetNotification(user.id);
  if ((monthlyBudgetMinor ?? 0) > 0) {
    await awardBadge(user.id, "butce-bekcisi");
  }

  // Para birimi değişince bütün sayfalardaki toplamlar değişir.
  revalidatePath("/", "layout");
  revalidatePath("/abonelikler/ekle");
  return { success: "Profilin kaydedildi." };
}

export async function deleteAccount(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const session = await getSession();
  if (!session) {
    redirect("/giris");
  }

  const user = session.user;
  const typedEmail = normalizeEmail(String(formData.get("confirmEmail") ?? ""));
  const password = String(formData.get("password") ?? "");

  if (typedEmail !== normalizeEmail(user.email)) {
    return { error: "Hesabı silmek için e-posta adresini aynı şekilde yaz." };
  }

  const credential = await prisma.account.findFirst({
    where: {
      userId: user.id,
      providerId: "credential",
      password: { not: null },
    },
    select: { id: true },
  });
  const hasPassword = Boolean(credential);
  const gate = accountDeleteGate({
    hasPassword,
    password,
    sessionCreatedAt: new Date(session.session.createdAt),
  });

  if (!gate.ok) {
    return {
      error:
        gate.reason === "password"
          ? "Hesabı silmek için şifreni yaz."
          : "Hesabı silmek için Google ile yeniden giriş yap.",
    };
  }

  if (hasPassword) {
    if (password.length > 128) {
      return { error: "Şifre hatalı." };
    }
    if (!(await consumeRateLimit(`delete-account:${user.id}`, 5, 60_000))) {
      return { error: RATE_LIMIT_MESSAGE };
    }
    try {
      await auth.api.verifyPassword({
        body: { password },
        headers: await headers(),
      });
    } catch {
      return { error: "Şifre hatalı." };
    }
  }

  try {
    await auth.api.deleteUser({
      body: hasPassword ? { password } : {},
      headers: await headers(),
    });
  } catch {
    return { error: "Hesap silinemedi. Verilerin duruyor." };
  }

  redirect("/");
}
