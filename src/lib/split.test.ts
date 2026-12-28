import { describe, expect, it } from "vitest";

import {
  comparePlanCosts,
  countedMonthlyAmounts,
  countedPriceMinor,
  exceedsPlanLimit,
  isIndividualShare,
  isPaidForPeriod,
  receivableMinor,
  scaleMinorByShare,
  sharesExceedPrice,
  shareReminderText,
  splitEqual,
  splitShares,
  whatsappShareHref,
} from "@/lib/split";

describe("eşit bölüşüm", () => {
  it("100 ₺ / 3 kişide kuruş farkını sahibine ekler", () => {
    expect(splitEqual(10_000, 3)).toEqual([3334, 3333, 3333]);
    expect(splitEqual(10_000, 3).reduce((sum, share) => sum + share, 0)).toBe(
      10_000,
    );
  });

  it("tek kişide tutarın tamamını verir", () => {
    expect(splitEqual(5999, 1)).toEqual([5999]);
  });
});

describe("splitShares", () => {
  it("eşit paylaşımda üyeleri hesaplar", () => {
    const result = splitShares({
      totalMinor: 10_000,
      mode: "EQUAL",
      members: [{ name: "Ayşe" }, { name: "Can" }],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.ownerShareMinor).toBe(3334);
      expect(result.members.map((member) => member.shareMinor)).toEqual([
        3333, 3333,
      ]);
      expect(result.remainderMinor).toBe(1);
    }
  });

  it("özel tutarda sahip kalanı alır", () => {
    const result = splitShares({
      totalMinor: 10_000,
      mode: "AMOUNT",
      members: [
        { name: "Ayşe", amountMinor: 4000 },
        { name: "Can", amountMinor: 2500 },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.ownerShareMinor).toBe(3500);
    }
  });

  it("yüzde toplamı 100 değilse kaydı reddeder", () => {
    const result = splitShares({
      totalMinor: 10_000,
      mode: "PERCENT",
      ownerPercent: 40,
      members: [
        { name: "Ayşe", percent: 40 },
        { name: "Can", percent: 10 },
      ],
    });
    expect(result).toEqual({
      ok: false,
      error: "Paylar toplamı %100 olmalı.",
    });
  });

  it("yüzdeler 100 ise kuruşları tam böler", () => {
    const result = splitShares({
      totalMinor: 10_000,
      mode: "PERCENT",
      ownerPercent: 50,
      members: [
        { name: "Ayşe", percent: 25 },
        { name: "Can", percent: 25 },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(
        result.ownerShareMinor +
          result.members.reduce((sum, member) => sum + member.shareMinor, 0),
      ).toBe(10_000);
    }
  });

  it("üyesiz paylaşımı bireysel sayar", () => {
    expect(isIndividualShare(true, 0)).toBe(true);
    expect(isIndividualShare(true, 2)).toBe(false);
    const result = splitShares({
      totalMinor: 5999,
      mode: "EQUAL",
      members: [],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.ownerShareMinor).toBe(5999);
    }
  });
});

describe("panel payı ve alacak", () => {
  it("ayar açıkken yalnızca kendi payını sayar", () => {
    expect(
      countedPriceMinor({
        priceMinor: 10_000,
        isShared: true,
        memberShareMinors: [3333, 3333],
        countOwnShareOnly: true,
      }),
    ).toBe(3334);
    expect(
      countedPriceMinor({
        priceMinor: 10_000,
        isShared: true,
        memberShareMinors: [3333, 3333],
        countOwnShareOnly: false,
      }),
    ).toBe(10_000);
    expect(scaleMinorByShare(20_000, 10_000, 3334)).toBe(6668);
  });

  it("ortak değişen tutarda her ayın tutarını kişi payına çevirir", () => {
    const rows = countedMonthlyAmounts(
      [
        { monthKey: "2026-10", amountMinor: 8_000 },
        { monthKey: "2026-11", amountMinor: 12_000 },
      ],
      10_000,
      5_000,
    );
    expect(rows).toEqual([
      { monthKey: "2026-10", amountMinor: 4_000 },
      { monthKey: "2026-11", amountMinor: 6_000 },
    ]);
  });

  it("ödenmeyen payları alacak olarak toplar", () => {
    expect(
      receivableMinor([
        { shareMinor: 3333, paid: true },
        { shareMinor: 3333, paid: false },
      ]),
    ).toBe(3333);
  });

  it("ödeme işaretini yalnızca o dönem için geçerli sayar", () => {
    expect(
      isPaidForPeriod(
        [{ periodIso: "2026-12-15", isPaid: true }],
        "2026-12-15",
      ),
    ).toBe(true);
    expect(
      isPaidForPeriod(
        [{ periodIso: "2026-11-15", isPaid: true }],
        "2026-12-15",
      ),
    ).toBe(false);
  });

  it("plan sınırını aşınca uyarır", () => {
    expect(exceedsPlanLimit(7, 6)).toBe(true);
    expect(exceedsPlanLimit(6, 6)).toBe(false);
  });

  it("özel tutar payları yeni fiyatı aşınca uyarır", () => {
    expect(sharesExceedPrice(5_000, [3_000, 3_000])).toBe(true);
    expect(sharesExceedPrice(10_000, [3_000, 3_000])).toBe(false);
    expect(sharesExceedPrice(6_000, [3_000, 3_000])).toBe(false);
  });
});

describe("karşılaştırma ve hatırlatma", () => {
  it("aile planında kişi başı maliyeti karşılaştırır", () => {
    expect(
      comparePlanCosts({
        individualMonthlyMinor: 11_500,
        familyMonthlyMinor: 19_900,
        familyMembers: 6,
      }),
    ).toEqual({
      individualPerPersonMinor: 11_500,
      familyPerPersonMinor: 3317,
      familyCheaper: true,
      savePerPersonMinor: 8183,
    });
  });

  it("geçersiz üye payını ve yüzdeyi reddeder", () => {
    expect(
      splitShares({
        totalMinor: 10_000,
        mode: "AMOUNT",
        members: [{ name: "Ayşe", amountMinor: -1 }],
      }),
    ).toEqual({ ok: false, error: "Üye payını 45,00 gibi yaz." });
    expect(
      splitShares({
        totalMinor: 10_000,
        mode: "AMOUNT",
        members: [
          { name: "Ayşe", amountMinor: 6000 },
          { name: "Can", amountMinor: 5000 },
        ],
      }),
    ).toEqual({ ok: false, error: "Paylar toplamı abonelik tutarını aşamaz." });
    expect(
      splitShares({
        totalMinor: 10_000,
        mode: "PERCENT",
        ownerPercent: 40,
        members: [{ name: "Ayşe", percent: 140 }],
      }),
    ).toEqual({ ok: false, error: "Yüzdeyi 0–100 arasında tam sayı yaz." });
    expect(() => comparePlanCosts({
      individualMonthlyMinor: 1000,
      familyMonthlyMinor: 2000,
      familyMembers: 1,
    })).toThrow("Aile planı kişi sayısı geçersiz.");
    expect(scaleMinorByShare(1000, 0, 0)).toBe(1000);
  });

  it("hatırlatma metninde kişisel veri kullanmaz", () => {
    const text = shareReminderText({
      serviceName: "Spotify",
      planName: "Aile",
      shareLabel: "45 ₺",
      dateLabel: "15 Aralık",
    });
    expect(text).toBe("Spotify Aile payın 45 ₺, ödeme 15 Aralık");
    expect(whatsappShareHref(text)).toContain("https://wa.me/?text=");
    expect(text).not.toMatch(/@|telefon|e-posta/i);
  });
});
