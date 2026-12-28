import { describe, expect, it } from "vitest";

import { metadataBaseUrl } from "@/lib/app-url";

describe("metadataBaseUrl", () => {
  it("geçerli uygulama adresini kullanır", () => {
    expect(metadataBaseUrl("https://abonem.vercel.app").href).toBe(
      "https://abonem.vercel.app/",
    );
  });

  it("boş veya bozuk adreste yerel köke düşer", () => {
    const previous = process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.NEXT_PUBLIC_APP_URL;
    try {
      expect(metadataBaseUrl("").href).toBe("http://localhost:3000/");
      expect(metadataBaseUrl("   ").href).toBe("http://localhost:3000/");
      expect(metadataBaseUrl("not-a-url").href).toBe("http://localhost:3000/");
      expect(metadataBaseUrl().href).toBe("http://localhost:3000/");
    } finally {
      if (previous === undefined) {
        delete process.env.NEXT_PUBLIC_APP_URL;
      } else {
        process.env.NEXT_PUBLIC_APP_URL = previous;
      }
    }
  });
});
