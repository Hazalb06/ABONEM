import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { cronRunsAtMostOnceADay } from "@/lib/cron-schedule";

type VercelCron = { path: string; schedule: string };

describe("cron zamanları", () => {
  it("tek saat ve dakikayı günde bir kez sayar", () => {
    expect(cronRunsAtMostOnceADay("0 6 * * *")).toBe(true);
    expect(cronRunsAtMostOnceADay("45 12 * * 1-5")).toBe(true);
    expect(cronRunsAtMostOnceADay("0 * * * *")).toBe(false);
    expect(cronRunsAtMostOnceADay("*/30 * * * *")).toBe(false);
    expect(cronRunsAtMostOnceADay("0 6,18 * * *")).toBe(false);
  });

  it("vercel.json içindeki üç görev günde birden fazla çalışmaz", () => {
    const file = JSON.parse(
      readFileSync(join(process.cwd(), "vercel.json"), "utf8"),
    ) as { crons: VercelCron[] };

    expect(file.crons.map((cron) => cron.path)).toEqual([
      "/api/cron/fx",
      "/api/cron/reminders",
      "/api/cron/prices",
    ]);
    for (const cron of file.crons) {
      expect(cronRunsAtMostOnceADay(cron.schedule), cron.path).toBe(true);
    }
  });
});
