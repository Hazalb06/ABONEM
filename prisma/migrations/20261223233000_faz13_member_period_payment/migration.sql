-- CreateTable
CREATE TABLE "SharedMemberPayment" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "periodDate" TIMESTAMP(3) NOT NULL,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SharedMemberPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SharedMemberPayment_memberId_periodDate_key" ON "SharedMemberPayment"("memberId", "periodDate");

-- CreateIndex
CREATE INDEX "SharedMemberPayment_memberId_periodDate_idx" ON "SharedMemberPayment"("memberId", "periodDate");

-- AddForeignKey
ALTER TABLE "SharedMemberPayment" ADD CONSTRAINT "SharedMemberPayment_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "SharedMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Mevcut tek dönem işaretini yeni tabloya taşı
INSERT INTO "SharedMemberPayment" ("id", "memberId", "periodDate", "isPaid", "updatedAt")
SELECT
    'pay_' || "id",
    "id",
    "paidPeriodDate",
    "isPaid",
    CURRENT_TIMESTAMP
FROM "SharedMember"
WHERE "paidPeriodDate" IS NOT NULL;

-- AlterTable
ALTER TABLE "SharedMember" DROP COLUMN "isPaid";
ALTER TABLE "SharedMember" DROP COLUMN "paidPeriodDate";
