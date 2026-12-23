-- CreateIndex
CREATE UNIQUE INDEX "UsageLog_subscriptionId_usedAt_key" ON "UsageLog"("subscriptionId", "usedAt");
