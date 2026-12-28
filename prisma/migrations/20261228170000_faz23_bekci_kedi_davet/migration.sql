-- AlterTable
ALTER TABLE "UserSettings" ADD COLUMN "monthlySalaryMinor" INTEGER;
ALTER TABLE "UserSettings" ADD COLUMN "playMoneySound" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "user" ADD COLUMN "inviteCode" TEXT;

-- CreateTable
CREATE TABLE "Invite" (
    "id" TEXT NOT NULL,
    "inviterId" TEXT NOT NULL,
    "inviteeId" TEXT NOT NULL,
    "inviteeEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Invite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InviteReward" (
    "id" TEXT NOT NULL,
    "inviteId" TEXT NOT NULL,
    "inviterId" TEXT NOT NULL,
    "inviteeId" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InviteReward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserBadge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "badgeKey" TEXT NOT NULL,
    "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserBadge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MonthlyUsageAsk" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "monthKey" TEXT NOT NULL,
    "opened" BOOLEAN NOT NULL,
    "wastedMinor" INTEGER NOT NULL DEFAULT 0,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MonthlyUsageAsk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_inviteCode_key" ON "user"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX "Invite_inviteeId_key" ON "Invite"("inviteeId");

-- CreateIndex
CREATE INDEX "Invite_inviterId_idx" ON "Invite"("inviterId");

-- CreateIndex
CREATE UNIQUE INDEX "InviteReward_inviteId_key" ON "InviteReward"("inviteId");

-- CreateIndex
CREATE UNIQUE INDEX "InviteReward_inviteeId_key" ON "InviteReward"("inviteeId");

-- CreateIndex
CREATE INDEX "InviteReward_inviterId_idx" ON "InviteReward"("inviterId");

-- CreateIndex
CREATE UNIQUE INDEX "UserBadge_userId_badgeKey_key" ON "UserBadge"("userId", "badgeKey");

-- CreateIndex
CREATE INDEX "UserBadge_userId_idx" ON "UserBadge"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "MonthlyUsageAsk_subscriptionId_monthKey_key" ON "MonthlyUsageAsk"("subscriptionId", "monthKey");

-- CreateIndex
CREATE INDEX "MonthlyUsageAsk_userId_monthKey_idx" ON "MonthlyUsageAsk"("userId", "monthKey");

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_inviteeId_fkey" FOREIGN KEY ("inviteeId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InviteReward" ADD CONSTRAINT "InviteReward_inviteId_fkey" FOREIGN KEY ("inviteId") REFERENCES "Invite"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InviteReward" ADD CONSTRAINT "InviteReward_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InviteReward" ADD CONSTRAINT "InviteReward_inviteeId_fkey" FOREIGN KEY ("inviteeId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserBadge" ADD CONSTRAINT "UserBadge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyUsageAsk" ADD CONSTRAINT "MonthlyUsageAsk_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyUsageAsk" ADD CONSTRAINT "MonthlyUsageAsk_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Checks
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_monthlySalaryMinor_check" CHECK ("monthlySalaryMinor" IS NULL OR ("monthlySalaryMinor" >= 0 AND "monthlySalaryMinor" <= 100000000));
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_inviteeEmail_check" CHECK (char_length("inviteeEmail") >= 3 AND char_length("inviteeEmail") <= 254);
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_not_self_check" CHECK ("inviterId" <> "inviteeId");
ALTER TABLE "InviteReward" ADD CONSTRAINT "InviteReward_not_self_check" CHECK ("inviterId" <> "inviteeId");
ALTER TABLE "UserBadge" ADD CONSTRAINT "UserBadge_badgeKey_check" CHECK (char_length("badgeKey") >= 1 AND char_length("badgeKey") <= 40);
ALTER TABLE "MonthlyUsageAsk" ADD CONSTRAINT "MonthlyUsageAsk_monthKey_check" CHECK ("monthKey" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$');
ALTER TABLE "MonthlyUsageAsk" ADD CONSTRAINT "MonthlyUsageAsk_wastedMinor_check" CHECK ("wastedMinor" >= 0 AND "wastedMinor" <= 100000000);
ALTER TABLE "user" ADD CONSTRAINT "user_inviteCode_check" CHECK ("inviteCode" IS NULL OR "inviteCode" ~ '^[A-Z0-9]{8,12}$');
