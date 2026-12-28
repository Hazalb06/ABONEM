-- CreateTable
CREATE TABLE "PaymentCard" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "expiryMonth" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentCard_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN "paymentCardId" TEXT;
ALTER TABLE "Subscription" ADD COLUMN "pauseNote" TEXT;
ALTER TABLE "Subscription" ADD COLUMN "resumeDate" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "PaymentCard_userId_idx" ON "PaymentCard"("userId");

-- CreateIndex
CREATE INDEX "Subscription_paymentCardId_idx" ON "Subscription"("paymentCardId");

-- CreateIndex
CREATE INDEX "Subscription_resumeDate_idx" ON "Subscription"("resumeDate");

-- AddForeignKey
ALTER TABLE "PaymentCard" ADD CONSTRAINT "PaymentCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_paymentCardId_fkey" FOREIGN KEY ("paymentCardId") REFERENCES "PaymentCard"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Checks
ALTER TABLE "PaymentCard" ADD CONSTRAINT "PaymentCard_name_check" CHECK (char_length("name") >= 1 AND char_length("name") <= 40);
ALTER TABLE "PaymentCard" ADD CONSTRAINT "PaymentCard_expiryMonth_check" CHECK ("expiryMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$');
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_pauseNote_check" CHECK ("pauseNote" IS NULL OR char_length("pauseNote") <= 200);
