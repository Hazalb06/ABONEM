import { describe, expect, it } from "vitest";

import {
  AI_REPORT_COMMENT_PENDING_MS,
  freeAiReportCommentBlocked,
  stalePendingAiReportComment,
} from "@/lib/report-quota";

describe("ücretsiz rapor yorumu hakkı", () => {
  const now = new Date("2026-12-28T12:00:00.000Z");

  it("kayıt yoksa hak açıktır", () => {
    expect(freeAiReportCommentBlocked(null, now)).toBe(false);
  });

  it("kullanılmış hak ikinci isteği keser", () => {
    expect(
      freeAiReportCommentBlocked(
        { status: "USED", updatedAt: now },
        now,
      ),
    ).toBe(true);
  });

  it("taze bekleyen kayıt eşzamanlı isteği keser", () => {
    expect(
      freeAiReportCommentBlocked(
        { status: "PENDING", updatedAt: now },
        now,
      ),
    ).toBe(true);
  });

  it("süresi geçen bekleyen kayıt hakkı yakmaz", () => {
    const stale = {
      status: "PENDING" as const,
      updatedAt: new Date(now.getTime() - AI_REPORT_COMMENT_PENDING_MS),
    };
    expect(freeAiReportCommentBlocked(stale, now)).toBe(false);
    expect(stalePendingAiReportComment(stale, now)).toBe(true);
  });
});
