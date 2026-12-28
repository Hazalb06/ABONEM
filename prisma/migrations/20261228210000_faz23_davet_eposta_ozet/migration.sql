-- CreateTable
CREATE TABLE "InviteRewardedEmail" (
    "id" TEXT NOT NULL,
    "emailHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InviteRewardedEmail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InviteRewardedEmail_emailHash_key" ON "InviteRewardedEmail"("emailHash");

-- Checks
ALTER TABLE "InviteRewardedEmail" ADD CONSTRAINT "InviteRewardedEmail_emailHash_check" CHECK (char_length("emailHash") = 64);
