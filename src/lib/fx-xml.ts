import { FOREIGN_CURRENCIES, type ForeignCurrency } from "@/lib/calc";

const MAX_XML_CHARS = 512_000;

export type TcmbRates = {
  dateIso: string;
  rates: Partial<Record<ForeignCurrency, string>>;
};

function hasUnsafeXml(xml: string): boolean {
  const upper = xml.toUpperCase();
  return upper.includes("<!DOCTYPE") || upper.includes("<!ENTITY");
}

function extractTag(block: string, tag: string): string | null {
  const match = block.match(new RegExp(`<${tag}>([^<]*)</${tag}>`, "i"));
  const value = match?.[1]?.trim();
  return value ? value : null;
}

function parseBulletinDate(xml: string): string | null {
  const match = xml.match(
    /<Tarih_Date\b[^>]*\bTarih="(\d{2})\.(\d{2})\.(\d{4})"/,
  );
  if (!match) {
    return null;
  }

  const day = match[1];
  const month = match[2];
  const year = match[3];
  if (!day || !month || !year) {
    return null;
  }

  return `${year}-${month}-${day}`;
}

function parsePositiveRate(value: string): string | null {
  const normalized = value.trim().replace(",", ".");
  if (!/^\d+(?:\.\d{1,6})?$/.test(normalized)) {
    return null;
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  return normalized;
}

function parseUnit(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) {
    return null;
  }

  const unit = Number(value);
  if (!Number.isInteger(unit) || unit <= 0 || unit > 1_000_000) {
    return null;
  }

  return unit;
}

function divideRateByUnit(rate: string, unit: number): string | null {
  if (unit === 1) {
    return rate;
  }

  const [wholePart, fractionPart = ""] = rate.split(".");
  if (!wholePart) {
    return null;
  }

  const scale = BigInt(1_000_000);
  const scaled =
    BigInt(wholePart) * scale + BigInt(fractionPart.padEnd(6, "0"));
  const perUnit = (scaled + BigInt(unit) / BigInt(2)) / BigInt(unit);
  const whole = perUnit / scale;
  const fraction = (perUnit % scale).toString().padStart(6, "0");
  return `${whole.toString()}.${fraction}`;
}

function parseCurrencyRate(xml: string, code: ForeignCurrency): string | null {
  const blockMatch = xml.match(
    new RegExp(
      `<Currency\\b[^>]*\\bCurrencyCode="${code}"[^>]*>([\\s\\S]*?)</Currency>`,
      "i",
    ),
  );
  const block = blockMatch?.[1];
  if (!block) {
    return null;
  }

  const selling = extractTag(block, "ForexSelling");
  const unit = parseUnit(extractTag(block, "Unit"));
  if (!selling || unit === null) {
    return null;
  }

  const rate = parsePositiveRate(selling);
  if (!rate) {
    return null;
  }

  return divideRateByUnit(rate, unit);
}

/** Dolar ve euro zorunludur; bültende olmayan diğer kurlar atlanır. */
export function parseTcmbRates(xml: string): TcmbRates | null {
  if (!xml || xml.length > MAX_XML_CHARS || hasUnsafeXml(xml)) {
    return null;
  }

  const dateIso = parseBulletinDate(xml);
  if (!dateIso) {
    return null;
  }

  const rates: TcmbRates["rates"] = {};
  for (const code of FOREIGN_CURRENCIES) {
    const rate = parseCurrencyRate(xml, code);
    if (rate) {
      rates[code] = rate;
    }
  }

  return rates.USD && rates.EUR ? { dateIso, rates } : null;
}
