import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { formatDate, formatMoney, formatRelative } from "@/lib/format";
import { LOCALES, matchLocale } from "@/lib/i18n/config";
import {
  createTranslator,
  planLabel,
  turkish,
  type Messages,
} from "@/lib/i18n/translate";
import { reminderCopy } from "@/lib/reminders";

const ROOT = join(process.cwd(), "src");

function loadMessages(locale: string): Messages {
  return JSON.parse(
    readFileSync(join(ROOT, "messages", `${locale}.json`), "utf8"),
  ) as Messages;
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return ["generated", "tasarim", "messages"].includes(entry.name)
        ? []
        : sourceFiles(path);
    }
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.")
      ? [path]
      : [];
  });
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{\w+\}|<\/?\w+>/g)].map((m) => m[0]).sort();
}

const translated = LOCALES.filter((locale) => locale !== "tr");
const english = loadMessages("en");

describe("çeviri dosyaları", () => {
  it("koddaki her metnin çevirisi vardır", () => {
    const missing = new Set<string>();
    for (const file of sourceFiles(ROOT)) {
      const source = readFileSync(file, "utf8");
      const calls = source.matchAll(
        /\b(?:rich\(\s*t,|t\()\s*("(?:[^"\\]|\\.)*")/g,
      );
      for (const call of calls) {
        const key = JSON.parse(call[1] ?? '""') as string;
        if (key && key !== "Abonem" && !(key in english)) {
          missing.add(key);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });

  it.each(translated)("%s eksiksizdir ve yer tutucuları korur", (locale) => {
    const messages = loadMessages(locale);
    expect(Object.keys(messages)).toEqual(Object.keys(english));
    for (const [key, value] of Object.entries(messages)) {
      expect(value.trim(), key).not.toBe("");
      expect(placeholders(value), key).toEqual(placeholders(key));
    }
  });
});

describe("dil seçimi", () => {
  it("tarayıcı dilini önceliğe göre eşler", () => {
    expect(matchLocale("de-CH,fr;q=0.8")).toBe("de");
    expect(matchLocale("nl;q=0.9,ja;q=0.5")).toBe("ja");
    expect(matchLocale("fr;q=0.4,ko;q=0.7")).toBe("ko");
    expect(matchLocale(null)).toBe("tr");
  });
});

describe("çeviri ve biçim", () => {
  const de = createTranslator("de", loadMessages("de"));

  it("Türkçede metin aynen kalır", () => {
    expect(turkish("Merhaba {ad}", { ad: "Hazal" })).toBe("Merhaba Hazal");
    expect(planLabel(turkish, "Aile yıllık")).toBe("Aile yıllık");
    expect(turkish("toString")).toBe("toString");
  });

  it("plan adını parçalarıyla çevirir", () => {
    expect(planLabel(de, "Aile yıllık")).toBe("Familie · Jährlich");
    expect(planLabel(de, "2 TB")).toBe("2 TB");
  });

  it("para ve tarihi dile göre yazar", () => {
    const date = new Date("2026-12-23T00:00:00.000Z");
    expect(formatMoney(6000, "TRY")).toBe("60,00 ₺");
    expect(formatMoney(6000, "TRY", "en")).toBe("₺60.00");
    expect(formatDate(date)).toBe("23.12.2026");
    expect(formatDate(date, "en")).toBe("23/12/2026");
    expect(formatRelative(date, date, "en")).toBe("today");
  });

  it("hatırlatma metnini seçilen dilde yazar", () => {
    const copy = reminderCopy({
      name: "Spotify",
      priceMinor: 6000,
      currency: "TRY",
      eventDate: new Date("2026-12-26T00:00:00.000Z"),
      kind: "renewal",
      now: new Date("2026-12-23T09:00:00.000Z"),
      t: de,
    });
    expect(copy.title).toContain("Spotify");
    expect(copy.title).toContain("in 3 Tagen");
  });
});
