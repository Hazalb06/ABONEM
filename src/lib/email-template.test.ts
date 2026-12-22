import { describe, expect, it } from "vitest";

import { reminderEmailHtml, reminderEmailText } from "@/lib/email-template";

describe("reminder email", () => {
  it("kapatma bağlantısını ve kaçışlanmış metni içerir", () => {
    const html = reminderEmailHtml({
      title: "Netflix 229,99 ₺ yarın yenilenecek",
      body: "Netflix aboneliğin yarın yenilenecek.",
      unsubscribeUrl: "https://abonem.test/bildirim-kapat?token=abc",
    });
    expect(html).toContain("Bildirimleri kapat");
    expect(html).toContain("viewport");
    expect(html).not.toContain("<script>");

    const text = reminderEmailText({
      title: "Netflix 229,99 ₺ yarın yenilenecek",
      body: "Netflix aboneliğin yarın yenilenecek.",
      unsubscribeUrl: "https://abonem.test/bildirim-kapat?token=abc",
    });
    expect(text).toContain("Bildirimleri kapat:");
  });
});
