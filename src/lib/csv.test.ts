import { describe, expect, it } from "vitest";

import { CSV_BOM, escapeCsvCell, toCsv } from "@/lib/csv";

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

  it("+ - @ ile başlayan hücreleri de kaçışlar", () => {
    expect(escapeCsvCell("+1+1")).toBe("'+1+1");
    expect(escapeCsvCell("-2")).toBe("'-2");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });
});
