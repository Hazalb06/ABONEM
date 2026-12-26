const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export const CSV_BOM = "\uFEFF";

/** Excel formül enjeksiyonu: = + - @ ile başlayan hücre kaçışlanır. */
export function escapeCsvCell(value: string): string {
  const guarded = FORMULA_PREFIX.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(guarded)) {
    return `"${guarded.replace(/"/g, '""')}"`;
  }
  return guarded;
}

export function toCsv(headers: string[], rows: string[][]): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `${CSV_BOM}${lines.join("\r\n")}\r\n`;
}
