export const AI_REPORT_COMMENT_PENDING_MS = 2 * 60_000;

export type AiReportCommentCreditStatus = "PENDING" | "USED";

export type AiReportCommentCreditSnapshot = {
  status: AiReportCommentCreditStatus;
  updatedAt: Date;
};

/** Kullanılmış hak doludur. Taze bekleyen kayıt eşzamanlı isteği keser. */
export function freeAiReportCommentBlocked(
  credit: AiReportCommentCreditSnapshot | null,
  now: Date = new Date(),
): boolean {
  if (!credit) {
    return false;
  }

  if (credit.status === "USED") {
    return true;
  }

  return now.getTime() - credit.updatedAt.getTime() < AI_REPORT_COMMENT_PENDING_MS;
}

export function stalePendingAiReportComment(
  credit: AiReportCommentCreditSnapshot,
  now: Date = new Date(),
): boolean {
  return (
    credit.status === "PENDING" &&
    now.getTime() - credit.updatedAt.getTime() >= AI_REPORT_COMMENT_PENDING_MS
  );
}
