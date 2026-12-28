-- CreateEnum
CREATE TYPE "AiReportCommentStatus" AS ENUM ('PENDING', 'USED');

-- CreateTable
CREATE TABLE "AiReportCommentCredit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "monthKey" TEXT NOT NULL,
    "status" "AiReportCommentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiReportCommentCredit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AiReportCommentCredit_userId_monthKey_key" ON "AiReportCommentCredit"("userId", "monthKey");

-- CreateIndex
CREATE INDEX "AiReportCommentCredit_userId_idx" ON "AiReportCommentCredit"("userId");

-- AddForeignKey
ALTER TABLE "AiReportCommentCredit" ADD CONSTRAINT "AiReportCommentCredit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
