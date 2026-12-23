import { describe, expect, it } from "vitest";

import { parseTcmbRates } from "@/lib/fx-xml";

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

describe("parseTcmbRates", () => {
  it("USD ve EUR ForexSelling değerlerini okur", () => {
    expect(parseTcmbRates(sample)).toEqual({
      dateIso: "2026-12-22",
      rates: { USD: "51.4670", EUR: "55.0624" },
    });
  });

  it("frangı okur, 100 birimlik yeni 1 birime çevirir", () => {
    const xml = sample.replace(
      "</Tarih_Date>",
      `<Currency CurrencyCode="CHF"><Unit>1</Unit><ForexSelling>59.5977</ForexSelling></Currency>
       <Currency CurrencyCode="JPY"><Unit>100</Unit><ForexSelling>31.9366</ForexSelling></Currency>
       <Currency CurrencyCode="KWD"><Unit>1</Unit><ForexSelling>166.8976</ForexSelling></Currency>
       </Tarih_Date>`,
    );
    expect(parseTcmbRates(xml)?.rates).toEqual({
      USD: "51.4670",
      EUR: "55.0624",
      CHF: "59.5977",
      JPY: "0.319366",
    });
  });

  it("DOCTYPE içeren XML'i reddeder", () => {
    expect(
      parseTcmbRates(
        `<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>${sample}`,
      ),
    ).toBeNull();
  });

  it("eksik kurda null döner", () => {
    expect(
      parseTcmbRates('<Tarih_Date Tarih="22.12.2026"></Tarih_Date>'),
    ).toBeNull();
  });
});
