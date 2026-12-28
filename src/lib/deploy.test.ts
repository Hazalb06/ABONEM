import { describe, expect, it, vi } from "vitest";
import {
  isConnectionError,
  runWithRetry,
} from "../../scripts/migrate-retry.mjs";
import vercel from "../../vercel.json";

const asleep = {
  ok: false,
  output: "Error: P1001: Can't reach database server",
};
const done = { ok: true, output: "" };

describe("yayın ayarları", () => {
  it("yalnızca main dalını yayınlar", () => {
    expect(vercel.git.deploymentEnabled).toEqual({ "**": false, main: true });
    expect(vercel.buildCommand).toContain("node scripts/migrate-deploy.mjs");
  });

  it("bağlantı hatasını tanır", () => {
    expect(isConnectionError(asleep.output)).toBe(true);
    expect(isConnectionError("Error: P3009")).toBe(false);
  });

  it("veritabanı uykudaysa yeniden dener", async () => {
    const run = vi
      .fn()
      .mockResolvedValueOnce(asleep)
      .mockResolvedValueOnce(done);
    const sleep = vi.fn(async () => {});
    await expect(
      runWithRetry({ run, sleep, log: () => {}, delaysMs: [10, 20] }),
    ).resolves.toBe(true);
    expect(run).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(10);
  });

  it("deneme hakkı bitince durur", async () => {
    const run = vi.fn(async () => asleep);
    const sleep = vi.fn(async () => {});
    await expect(
      runWithRetry({ run, sleep, log: () => {}, delaysMs: [10, 20] }),
    ).resolves.toBe(false);
    expect(run).toHaveBeenCalledTimes(3);
  });

  it("bağlantı dışı hatada yeniden denemez", async () => {
    const run = vi.fn(async () => ({ ok: false, output: "Error: P3009" }));
    const sleep = vi.fn(async () => {});
    await expect(
      runWithRetry({ run, sleep, log: () => {}, delaysMs: [10] }),
    ).resolves.toBe(false);
    expect(run).toHaveBeenCalledTimes(1);
  });
});
