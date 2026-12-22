import { describe, expect, it } from "vitest";

import { parseTcmbUsdEur } from "@/lib/fx-xml";

const sample = `<?xml version="1.0" encoding="UTF-8"?>
<Tarih_Date Tarih="22.12.2026" Date="12/22/2026" Bulten_No="2026/241">
  <Currency CrossOrder="0" Kod="USD" CurrencyCode="USD">
    <Unit>1</Unit>
    <ForexBuying>51.3744</ForexBuying>
    <ForexSelling>51.4670</ForexSelling>
  </Currency>
  <Currency CrossOrder="3" Kod="EUR" CurrencyCode="EUR">
    <Unit>1</Unit>
    <ForexBuying>54.9010</ForexBuying>
    <ForexSelling>55.0624</ForexSelling>
  </Currency>
</Tarih_Date>`;

describe("parseTcmbUsdEur", () => {
  it("USD ve EUR ForexSelling değerlerini okur", () => {
    expect(parseTcmbUsdEur(sample)).toEqual({
      dateIso: "2026-12-22",
      USD: "51.4670",
      EUR: "55.0624",
    });
  });

  it("DOCTYPE içeren XML'i reddeder", () => {
    expect(
      parseTcmbUsdEur(
        `<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>${sample}`,
      ),
    ).toBeNull();
  });

  it("eksik kurda null döner", () => {
    expect(
      parseTcmbUsdEur('<Tarih_Date Tarih="22.12.2026"></Tarih_Date>'),
    ).toBeNull();
  });
});
