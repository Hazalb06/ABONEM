import "server-only";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/server/auth";
import { prisma } from "@/server/db";

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect("/giris");
  }

  return session.user;
}

export async function getUserRole(userId: string) {
  const row = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  return row?.role ?? "USER";
}

/** Yönetici değilse sayfanın varlığı sızmasın diye 404. */
export async function requireAdmin() {
  const user = await requireUser();
  const role = await getUserRole(user.id);
  if (role !== "ADMIN") {
    notFound();
  }
  return user;
}
