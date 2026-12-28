-- AlterTable
ALTER TABLE "Service" ADD COLUMN "directAmount" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "ServicePlan" ADD COLUMN "sourceUrl" TEXT,
ADD COLUMN "isClosed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "isStartingPrice" BOOLEAN NOT NULL DEFAULT false;
