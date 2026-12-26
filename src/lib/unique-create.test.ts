import { describe, expect, it } from "vitest";

import {
  isUniqueConstraintError,
  readOrCreateOnUniqueConflict,
} from "@/lib/unique-create";

describe("eşzamanlı kayıt oluşturma", () => {
  it("P2002 kodunu tanır", () => {
    expect(isUniqueConstraintError({ code: "P2002" })).toBe(true);
    expect(isUniqueConstraintError({ code: "P2003" })).toBe(false);
    expect(isUniqueConstraintError(new Error("P2002"))).toBe(false);
  });

  it("aynı anda iki oluşturma UserPlan_userId_key çakışmasında tek kayıt bırakır", async () => {
    let row: { userId: string } | null = null;
    let creates = 0;

    async function read() {
      return row;
    }

    async function create() {
      creates += 1;
      await Promise.resolve();
      if (row) {
        throw { code: "P2002", meta: { target: ["userId"] } };
      }
      row = { userId: "user-1" };
      return row;
    }

    const [first, second] = await Promise.all([
      readOrCreateOnUniqueConflict({ read, create }),
      readOrCreateOnUniqueConflict({ read, create }),
    ]);

    expect(first).toEqual({ userId: "user-1" });
    expect(second).toEqual({ userId: "user-1" });
    expect(creates).toBeGreaterThanOrEqual(1);
    expect(row).toEqual({ userId: "user-1" });
  });
});
