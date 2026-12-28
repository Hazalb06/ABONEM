import "server-only";

import { cache } from "react";

import type { CurrencyCode } from "@/lib/calc";
import { subscriptionCategory } from "@/lib/subscription";
import {
  buildValueReport,
  type CatalogPlanHint,
  type ValueInput,
  type ValueReport,
} from "@/lib/value";
import { resolveMonthlyUsage } from "@/lib/usage";
import { prisma } from "@/server/db";
import { getCatalog } from "@/server/queries/catalog";
import { getUserFxRates, type UserFxSnapshot } from "@/server/queries/fx";
import {
  countedSubscriptionPrice,
  getCountOwnShareOnly,
} from "@/server/queries/own-share";
import { getUsageSnapshots, snapshotFor } from "@/server/queries/usage";

export type ValuePageData = ValueReport & {
  rates: UserFxSnapshot;
  hasSubscriptions: boolean;
  cancelLinks: Record<string, boolean>;
};

export const getValuePageData = cache(
  async (userId: string, now: Date = new Date()): Promise<ValuePageData> => {
    const [rows, snapshots, catalog, rates, countOwnShareOnly] = await Promise.all([
      prisma.subscription.findMany({
        where: {
          userId,
          status: { in: ["ACTIVE", "TRIAL"] },
        },
        select: {
          id: true,
          customName: true,
          planName: true,
          priceMinor: true,
          currency: true,
          billingCycle: true,
          status: true,
          autoRenew: true,
          serviceId: true,
          service: {
            select: {
              slug: true,
              name: true,
              cancelUrl: true,
              cancelSteps: true,
              category: { select: { slug: true, name: true } },
            },
          },
          category: { select: { slug: true, name: true } },
          isShared: true,
          isMandatory: true,
          sharedMembers: { select: { shareMinor: true } },
        },
        orderBy: { nextRenewalDate: "asc" },
      }),
      getUsageSnapshots(userId, now),
      getCatalog(),
      getUserFxRates(userId),
      getCountOwnShareOnly(userId),
    ]);

    const plansByService = new Map<string, CatalogPlanHint[]>(
      catalog.services.map((service) => [
        service.id,
        service.plans.map((plan) => ({
          name: plan.name,
          priceMinor: plan.priceMinor,
          currency: plan.currency,
          billingCycle: plan.billingCycle,
          maxMembers: plan.maxMembers,
          isStudent: plan.isStudent,
          checkedAt: plan.checkedAt,
        })),
      ]),
    );

    const inputs: ValueInput[] = rows.map((row) => {
      const snapshot = snapshotFor(snapshots, row.id);
      const usage = resolveMonthlyUsage({
        checkInCount30: snapshot.checkInCount30,
        fullWindow: snapshot.fullWindow,
        frequency: snapshot.frequency,
      });
      const category = subscriptionCategory(row);

      return {
        id: row.id,
        name: row.customName ?? row.service?.name ?? row.planName,
        serviceSlug: row.service?.slug ?? null,
        categorySlug: category.slug,
        planName: row.planName,
        priceMinor: countedSubscriptionPrice({
          priceMinor: row.priceMinor,
          isShared: row.isShared,
          memberShareMinors: row.sharedMembers.map((member) => member.shareMinor),
          countOwnShareOnly,
        }),
        currency: row.currency as CurrencyCode,
        billingCycle: row.billingCycle,
        status: row.status,
        autoRenew: row.autoRenew,
        usageCount: usage.count,
        frequency: snapshot.frequency,
        importance: snapshot.importance,
        lastUsedAt: snapshot.lastUsedAt,
        checkInCount30: snapshot.checkInCount30,
        plans: row.serviceId ? (plansByService.get(row.serviceId) ?? []) : [],
        alreadyShared: row.isShared && row.sharedMembers.length > 0,
        isMandatory: row.isMandatory,
      };
    });

    const report = buildValueReport(inputs, rates, now);
    const cancelLinks: Record<string, boolean> = {};
    for (const row of rows) {
      cancelLinks[row.id] = Boolean(
        row.service?.cancelUrl || row.service?.cancelSteps,
      );
    }

    return {
      ...report,
      rates,
      hasSubscriptions: rows.length > 0,
      cancelLinks,
    };
  },
);
