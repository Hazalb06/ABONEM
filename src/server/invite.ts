import "server-only";

import { randomBytes } from "node:crypto";

import {
  canAttachInvite,
  canGrantInviteReward,
  INVITE_CODE_PATTERN,
  normalizeInviteCode,
  planAfterInviteReward,
} from "@/lib/invite";
import { isUniqueConstraintError } from "@/lib/unique-create";
import { prisma } from "@/server/db";
import { awardBadge } from "@/server/badges";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomInviteCode(): string {
  const bytes = randomBytes(10);
  let code = "";
  for (const byte of bytes) {
    code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return code;
}

export async function ensureInviteCode(userId: string): Promise<string> {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { inviteCode: true },
  });
  if (existing?.inviteCode && INVITE_CODE_PATTERN.test(existing.inviteCode)) {
    return existing.inviteCode;
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const inviteCode = randomInviteCode();
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { inviteCode },
        select: { inviteCode: true },
      });
      if (updated.inviteCode) {
        return updated.inviteCode;
      }
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Davet kodu oluşturulamadı.");
}

export async function attachInviteFromCode(options: {
  inviteeId: string;
  code: string | null;
}): Promise<void> {
  const code = normalizeInviteCode(options.code);
  if (!code) {
    return;
  }

  const [invitee, inviter] = await Promise.all([
    prisma.user.findUnique({
      where: { id: options.inviteeId },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        inviteReceived: { select: { id: true } },
      },
    }),
    prisma.user.findUnique({
      where: { inviteCode: code },
      select: { id: true, email: true },
    }),
  ]);

  if (!invitee || !inviter) {
    return;
  }

  const allowed = canAttachInvite({
    inviterId: inviter.id,
    inviteeId: invitee.id,
    inviterEmail: inviter.email,
    inviteeEmail: invitee.email,
    inviteeAlreadyInvited: Boolean(invitee.inviteReceived),
  });
  if (!allowed.ok) {
    return;
  }

  try {
    await prisma.invite.create({
      data: {
        inviterId: inviter.id,
        inviteeId: invitee.id,
        inviteeEmail: invitee.email,
      },
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }
    return;
  }

  if (invitee.emailVerified) {
    await grantInviteRewardIfEligible(invitee.id);
  }
}

export async function grantInviteRewardIfEligible(
  inviteeId: string,
): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`invite:${inviteeId}`}))`;

    const invite = await tx.invite.findUnique({
      where: { inviteeId },
      select: {
        id: true,
        inviterId: true,
        inviteeId: true,
        reward: { select: { id: true } },
        invitee: { select: { emailVerified: true } },
      },
    });

    if (!invite) {
      return false;
    }

    if (
      !canGrantInviteReward({
        inviteeVerified: invite.invitee.emailVerified,
        alreadyRewarded: Boolean(invite.reward),
        inviterId: invite.inviterId,
        inviteeId: invite.inviteeId,
      })
    ) {
      return false;
    }

    try {
      await tx.inviteReward.create({
        data: {
          inviteId: invite.id,
          inviterId: invite.inviterId,
          inviteeId: invite.inviteeId,
        },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return false;
      }
      throw error;
    }

    const plan = await tx.userPlan.findUnique({
      where: { userId: invite.inviterId },
    });
    const next = planAfterInviteReward({
      plan: plan?.plan ?? "FREE",
      status: plan?.status ?? "ACTIVE",
      currentPeriodEnd: plan?.currentPeriodEnd ?? null,
      provider: plan?.provider ?? null,
      providerRef: plan?.providerRef ?? null,
      interval: plan?.interval ?? null,
      cancelAtPeriodEnd: plan?.cancelAtPeriodEnd ?? false,
    });

    if (plan) {
      await tx.userPlan.update({
        where: { userId: invite.inviterId },
        data: next,
      });
    } else {
      await tx.userPlan.create({
        data: {
          userId: invite.inviterId,
          ...next,
        },
      });
    }

    return true;
  }).then(async (granted) => {
    if (granted) {
      const invite = await prisma.invite.findUnique({
        where: { inviteeId },
        select: { inviterId: true },
      });
      if (invite) {
        await awardBadge(invite.inviterId, "davetci");
      }
    }
    return granted;
  });
}

export async function getInviteSummary(userId: string) {
  const [code, rewards] = await Promise.all([
    ensureInviteCode(userId),
    prisma.inviteReward.count({ where: { inviterId: userId } }),
  ]);
  return { code, rewardedCount: rewards };
}
