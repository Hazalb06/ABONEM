import { describe, expect, it } from "vitest";

import { iyzicoAuthorizationHeader } from "@/lib/iyzico-auth";

describe("iyzico imza", () => {
  it("IYZWSv2 başlığı üretir ve gövde değişince imza değişir", () => {
    const first = iyzicoAuthorizationHeader({
      apiKey: "sandbox-key",
      secretKey: "sandbox-secret",
      randomKey: "123456789",
      uriPath: "/payment/bin/check",
      body: '{"binNumber":"535805"}',
    });
    const second = iyzicoAuthorizationHeader({
      apiKey: "sandbox-key",
      secretKey: "sandbox-secret",
      randomKey: "123456789",
      uriPath: "/payment/bin/check",
      body: '{"binNumber":"589004"}',
    });

    expect(first.startsWith("IYZWSv2 ")).toBe(true);
    expect(first).not.toBe(second);

    const decoded = Buffer.from(first.slice("IYZWSv2 ".length), "base64").toString(
      "utf8",
    );
    expect(decoded).toContain("apiKey:sandbox-key");
    expect(decoded).toContain("randomKey:123456789");
    expect(decoded).toMatch(/signature:[0-9a-f]{64}/);
  });
});
