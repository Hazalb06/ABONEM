-- CreateEnum
CREATE TYPE "AmountKind" AS ENUM ('FIXED', 'VARIABLE');

-- AlterTable
ALTER TABLE "Service" ADD COLUMN "amountKind" "AmountKind" NOT NULL DEFAULT 'FIXED';
ALTER TABLE "Service" ADD COLUMN "isMandatory" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN "amountKind" "AmountKind" NOT NULL DEFAULT 'FIXED';
ALTER TABLE "Subscription" ADD COLUMN "isMandatory" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Subscription" ADD COLUMN "installmentCount" INTEGER;
ALTER TABLE "Subscription" ADD COLUMN "installmentPaid" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MonthlyAmount" (
    "id" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "monthKey" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MonthlyAmount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MonthlyAmount_subscriptionId_monthKey_key" ON "MonthlyAmount"("subscriptionId", "monthKey");

-- CreateIndex
CREATE INDEX "MonthlyAmount_subscriptionId_idx" ON "MonthlyAmount"("subscriptionId");

-- AddForeignKey
ALTER TABLE "MonthlyAmount" ADD CONSTRAINT "MonthlyAmount_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Checks
ALTER TABLE "MonthlyAmount" ADD CONSTRAINT "MonthlyAmount_amountMinor_check" CHECK ("amountMinor" >= 0 AND "amountMinor" <= 100000000);
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_installmentCount_check" CHECK ("installmentCount" IS NULL OR ("installmentCount" >= 1 AND "installmentCount" <= 360));
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_installmentPaid_check" CHECK ("installmentPaid" >= 0 AND "installmentPaid" <= 360);
