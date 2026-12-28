import { describe, expect, it } from "vitest";

import { metadataBaseUrl } from "@/lib/app-url";

describe("metadataBaseUrl", () => {
  it("geçerli uygulama adresini kullanır", () => {
    expect(metadataBaseUrl("https://abonem.vercel.app").href).toBe(
      "https://abonem.vercel.app/",
    );
  });

  it("boş veya bozuk adreste yerel köke düşer", () => {
    expect(metadataBaseUrl("").href).toBe("http://localhost:3000/");
    expect(metadataBaseUrl("   ").href).toBe("http://localhost:3000/");
    expect(metadataBaseUrl("not-a-url").href).toBe("http://localhost:3000/");
    expect(metadataBaseUrl(undefined).href).toBe("http://localhost:3000/");
  });
});
