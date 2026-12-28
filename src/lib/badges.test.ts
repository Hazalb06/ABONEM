import { describe, expect, it } from "vitest";

import { badgesEarnedFromActions, isBadgeKey } from "@/lib/badges";

describe("rozetler", () => {
  it("yalnızca gerçek eyleme göre rozet seçer", () => {
    expect(
      badgesEarnedFromActions({
        subscriptionCount: 0,
        cancelledCount: 0,
        usageLogCount: 0,
        successfulInviteCount: 0,
        hasBudget: false,
      }),
    ).toEqual([]);

    expect(
      badgesEarnedFromActions({
        subscriptionCount: 1,
        cancelledCount: 1,
        usageLogCount: 0,
        successfulInviteCount: 0,
        hasBudget: false,
      }),
    ).toEqual(["ilk-adim", "para-avcisi"]);
  });

  it("bilinmeyen rozet anahtarını reddeder", () => {
    expect(isBadgeKey("para-avcisi")).toBe(true);
    expect(isBadgeKey("uydurma")).toBe(false);
  });
});
