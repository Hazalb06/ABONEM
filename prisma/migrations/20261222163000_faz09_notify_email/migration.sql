-- AlterTable
ALTER TABLE "UserSettings" ADD COLUMN "notifyEmail" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "Subscription_trialEndsAt_idx" ON "Subscription"("trialEndsAt");
