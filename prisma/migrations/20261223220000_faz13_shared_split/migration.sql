-- CreateEnum
CREATE TYPE "ShareMode" AS ENUM ('EQUAL', 'AMOUNT', 'PERCENT');

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN "isShared" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Subscription" ADD COLUMN "shareMode" "ShareMode" NOT NULL DEFAULT 'EQUAL';

-- AlterTable
ALTER TABLE "SharedMember" ADD COLUMN "sharePercent" INTEGER;
ALTER TABLE "SharedMember" ADD COLUMN "paidPeriodDate" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "UserSettings" ADD COLUMN "countOwnShareOnly" BOOLEAN NOT NULL DEFAULT true;

-- CheckConstraints
ALTER TABLE "SharedMember" ADD CONSTRAINT "SharedMember_sharePercent_check" CHECK ("sharePercent" IS NULL OR ("sharePercent" >= 0 AND "sharePercent" <= 100));
