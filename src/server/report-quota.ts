import "server-only";

import { isUniqueConstraintError } from "@/lib/unique-create";
import {
  AI_REPORT_COMMENT_PENDING_MS,
  freeAiReportCommentBlocked,
} from "@/lib/report-quota";
import { prisma } from "@/server/db";

export async function reserveFreeAiReportComment(
  userId: string,
  monthKey: string,
  now: Date = new Date(),
): Promise<boolean> {
  try {
    await prisma.aiReportCommentCredit.create({
      data: { userId, monthKey, status: "PENDING" },
    });
    return true;
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }
  }

  const existing = await prisma.aiReportCommentCredit.findUnique({
    where: { userId_monthKey: { userId, monthKey } },
    select: { id: true, status: true, updatedAt: true },
  });

  if (!existing || freeAiReportCommentBlocked(existing, now)) {
    return false;
  }

  const staleBefore = new Date(now.getTime() - AI_REPORT_COMMENT_PENDING_MS);
  const claimed = await prisma.aiReportCommentCredit.updateMany({
    where: {
      id: existing.id,
      userId,
      status: "PENDING",
      updatedAt: { lte: staleBefore },
    },
    data: { updatedAt: now },
  });

  return claimed.count === 1;
}

export async function completeFreeAiReportComment(
  userId: string,
  monthKey: string,
): Promise<void> {
  await prisma.aiReportCommentCredit.updateMany({
    where: { userId, monthKey, status: "PENDING" },
    data: { status: "USED" },
  });
}

export async function releaseFreeAiReportComment(
  userId: string,
  monthKey: string,
): Promise<void> {
  await prisma.aiReportCommentCredit.deleteMany({
    where: { userId, monthKey, status: "PENDING" },
  });
}

export async function hasUsedFreeAiReportComment(
  userId: string,
  monthKey: string,
): Promise<boolean> {
  const row = await prisma.aiReportCommentCredit.findUnique({
    where: { userId_monthKey: { userId, monthKey } },
    select: { status: true },
  });
  return row?.status === "USED";
}
