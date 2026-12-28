-- CreateTable
CREATE TABLE "PremiumGiftGrant" (
    "id" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "grantedById" TEXT,
    "duration" TEXT NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "kind" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "revokedById" TEXT,

    CONSTRAINT "PremiumGiftGrant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PremiumGiftGrant_recipientId_createdAt_idx" ON "PremiumGiftGrant"("recipientId", "createdAt");

-- CreateIndex
CREATE INDEX "PremiumGiftGrant_grantedById_idx" ON "PremiumGiftGrant"("grantedById");

-- CreateIndex
CREATE INDEX "PremiumGiftGrant_createdAt_idx" ON "PremiumGiftGrant"("createdAt");

-- AddForeignKey
ALTER TABLE "PremiumGiftGrant" ADD CONSTRAINT "PremiumGiftGrant_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PremiumGiftGrant" ADD CONSTRAINT "PremiumGiftGrant_grantedById_fkey" FOREIGN KEY ("grantedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PremiumGiftGrant" ADD CONSTRAINT "PremiumGiftGrant_revokedById_fkey" FOREIGN KEY ("revokedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
