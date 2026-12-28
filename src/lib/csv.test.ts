import { describe, expect, it } from "vitest";

import {
  CSV_BOM,
  csvAmount,
  csvDelimiter,
  escapeCsvCell,
  toCsv,
} from "@/lib/csv";

describe("CSV dışa aktarma", () => {
  it("UTF-8 BOM ile başlar", () => {
    const csv = toCsv(["Ad"], [["İstanbul"]]);
    expect(csv.startsWith(CSV_BOM)).toBe(true);
    expect(csv).toContain("İstanbul");
  });

  it("=HYPERLINK içeren adı zararsız hale getirir", () => {
    expect(escapeCsvCell('=HYPERLINK("http://kotu")')).toBe(
      `"'=HYPERLINK(""http://kotu"")"`,
    );
    const csv = toCsv(["Ad"], [["=HYPERLINK(\"http://kotu\")"]]);
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).not.toMatch(/(^|,)=HYPERLINK/);
  });

  it("tutarı kuruş değil lira yazar, Türkçe Excel'de sütunlara ayrılır", () => {
    const csv = toCsv(
      ["Ad", "Tutar"],
      [["Netflix", csvAmount(38999, "tr")]],
      csvDelimiter("tr"),
    );
    expect(csv).toContain("Netflix;389,99");
    expect(csvDelimiter("en")).toBe(",");
    expect(csvAmount(38999, "en")).toBe("389.99");
    expect(escapeCsvCell(" =1+1", ";")).toBe("' =1+1");
  });

  it("+ - @ ile başlayan hücreleri de kaçışlar", () => {
    expect(escapeCsvCell("+1+1")).toBe("'+1+1");
    expect(escapeCsvCell("-2")).toBe("'-2");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });
});
