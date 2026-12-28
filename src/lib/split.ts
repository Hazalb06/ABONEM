import { roundRatio } from "@/lib/calc";

export const SHARE_MODES = ["EQUAL", "AMOUNT", "PERCENT"] as const;
export type ShareMode = (typeof SHARE_MODES)[number];

export const MEMBER_NAME_MAX = 40;
export const MAX_SHARE_PEOPLE = 20;

export type SplitMemberShare = {
  name: string;
  shareMinor: number;
  percent: number | null;
};

export type SplitOk = {
  ok: true;
  ownerShareMinor: number;
  members: SplitMemberShare[];
  peopleCount: number;
  remainderMinor: number;
};

export type SplitErr = {
  ok: false;
  error: string;
};

export type SplitResult = SplitOk | SplitErr;

function assertMinor(amountMinor: number): void {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error("Tutar kuruş cinsinden tam sayı olmalı.");
  }
}

export function peopleCount(memberCount: number): number {
  return memberCount + 1;
}

/** Paylaşım kapalıysa veya yalnızca sahip varsa bireysel sayılır. */
export function isIndividualShare(
  isShared: boolean,
  memberCount: number,
): boolean {
  return !isShared || memberCount < 1;
}

export function exceedsPlanLimit(
  people: number,
  maxMembers: number,
): boolean {
  return maxMembers >= 1 && people > maxMembers;
}

/**
 * Eşit bölüşüm. Kuruş artanı sahibine eklenir.
 * 100,00 ₺ / 3 → 33,34 + 33,33 + 33,33
 */
export function splitEqual(totalMinor: number, people: number): number[] {
  assertMinor(totalMinor);
  if (!Number.isInteger(people) || people < 1 || people > MAX_SHARE_PEOPLE) {
    throw new Error("Kişi sayısı geçersiz.");
  }

  const base = Math.trunc(totalMinor / people);
  const remainder = totalMinor - base * people;
  return Array.from({ length: people }, (_, index) =>
    index === 0 ? base + remainder : base,
  );
}

function percentShares(totalMinor: number, percents: number[]): number[] {
  const raw = percents.map((percent) =>
    Math.trunc((totalMinor * percent) / 100),
  );
  const assigned = raw.reduce((sum, value) => sum + value, 0);
  raw[0] = (raw[0] ?? 0) + (totalMinor - assigned);
  return raw;
}

export function splitShares(options: {
  totalMinor: number;
  mode: ShareMode;
  members: { name: string; amountMinor?: number; percent?: number }[];
  ownerPercent?: number;
}): SplitResult {
  assertMinor(options.totalMinor);
  const names = options.members.map((member) => member.name.trim());
  if (names.some((name) => name.length < 1 || name.length > MEMBER_NAME_MAX)) {
    return { ok: false, error: "Üye adı 1–40 karakter olmalı." };
  }

  const people = peopleCount(names.length);
  if (people > MAX_SHARE_PEOPLE) {
    return { ok: false, error: "En fazla 20 kişi paylaşabilir." };
  }

  if (names.length === 0) {
    return {
      ok: true,
      ownerShareMinor: options.totalMinor,
      members: [],
      peopleCount: 1,
      remainderMinor: 0,
    };
  }

  if (options.mode === "EQUAL") {
    const shares = splitEqual(options.totalMinor, people);
    const ownerShareMinor = shares[0] ?? options.totalMinor;
    return {
      ok: true,
      ownerShareMinor,
      members: names.map((name, index) => ({
        name,
        shareMinor: shares[index + 1] ?? 0,
        percent: null,
      })),
      peopleCount: people,
      remainderMinor: ownerShareMinor - (shares[1] ?? ownerShareMinor),
    };
  }

  if (options.mode === "AMOUNT") {
    const amounts = options.members.map((member) => member.amountMinor ?? -1);
    if (
      amounts.some(
        (amount) => !Number.isInteger(amount) || amount < 0 || amount > options.totalMinor,
      )
    ) {
      return { ok: false, error: "Üye payını 45,00 gibi yaz." };
    }
    const memberTotal = amounts.reduce((sum, amount) => sum + amount, 0);
    if (memberTotal > options.totalMinor) {
      return { ok: false, error: "Paylar toplamı abonelik tutarını aşamaz." };
    }
    return {
      ok: true,
      ownerShareMinor: options.totalMinor - memberTotal,
      members: names.map((name, index) => ({
        name,
        shareMinor: amounts[index] ?? 0,
        percent: null,
      })),
      peopleCount: people,
      remainderMinor: 0,
    };
  }

  const ownerPercent = options.ownerPercent ?? -1;
  const memberPercents = options.members.map((member) => member.percent ?? -1);
  const percents = [ownerPercent, ...memberPercents];
  if (
    percents.some(
      (percent) => !Number.isInteger(percent) || percent < 0 || percent > 100,
    )
  ) {
    return { ok: false, error: "Yüzdeyi 0–100 arasında tam sayı yaz." };
  }
  const percentTotal = percents.reduce((sum, percent) => sum + percent, 0);
  if (percentTotal !== 100) {
    return { ok: false, error: "Paylar toplamı %100 olmalı." };
  }

  const shares = percentShares(options.totalMinor, percents);
  return {
    ok: true,
    ownerShareMinor: shares[0] ?? 0,
    members: names.map((name, index) => ({
      name,
      shareMinor: shares[index + 1] ?? 0,
      percent: memberPercents[index] ?? 0,
    })),
    peopleCount: people,
    remainderMinor: 0,
  };
}

export function ownerShareMinor(
  priceMinor: number,
  memberShares: number[],
): number {
  assertMinor(priceMinor);
  const membersTotal = memberShares.reduce((sum, share) => {
    assertMinor(share);
    return sum + share;
  }, 0);
  return Math.max(0, priceMinor - membersTotal);
}

/** Özel tutar paylaşımında fiyat düşünce üye payları yeni tutarı aşabilir. */
export function sharesExceedPrice(
  priceMinor: number,
  memberShareMinors: number[],
): boolean {
  assertMinor(priceMinor);
  const membersTotal = memberShareMinors.reduce((sum, share) => {
    assertMinor(share);
    return sum + share;
  }, 0);
  return membersTotal > priceMinor;
}

export function countedPriceMinor(options: {
  priceMinor: number;
  isShared: boolean;
  memberShareMinors: number[];
  countOwnShareOnly: boolean;
}): number {
  if (
    !options.countOwnShareOnly ||
    isIndividualShare(options.isShared, options.memberShareMinors.length)
  ) {
    return options.priceMinor;
  }
  return ownerShareMinor(options.priceMinor, options.memberShareMinors);
}

/** Değişen tutarın her ayını, güncel kendi payı oranına göre ölçekler. */
export function countedMonthlyAmounts(
  rows: { monthKey: string; amountMinor: number }[],
  fullPriceMinor: number,
  countedMinor: number,
): { monthKey: string; amountMinor: number }[] {
  return rows.map((row) => ({
    monthKey: row.monthKey,
    amountMinor: scaleMinorByShare(
      row.amountMinor,
      fullPriceMinor,
      countedMinor,
    ),
  }));
}

/** Geçmiş tutarı, güncel kendi payı oranına göre ölçekler. */
export function scaleMinorByShare(
  amountMinor: number,
  fullPriceMinor: number,
  countedMinor: number,
): number {
  assertMinor(amountMinor);
  assertMinor(fullPriceMinor);
  assertMinor(countedMinor);
  if (fullPriceMinor === countedMinor || fullPriceMinor === 0) {
    return amountMinor;
  }
  return roundRatio(
    BigInt(amountMinor) * BigInt(countedMinor),
    BigInt(fullPriceMinor),
  );
}

export function isPaidForPeriod(
  payments: { periodIso: string; isPaid: boolean }[],
  periodIso: string,
): boolean {
  return payments.some(
    (payment) => payment.isPaid && payment.periodIso === periodIso,
  );
}

export function receivableMinor(
  members: { shareMinor: number; paid: boolean }[],
): number {
  return members.reduce(
    (sum, member) => (member.paid ? sum : sum + member.shareMinor),
    0,
  );
}

export function comparePlanCosts(options: {
  individualMonthlyMinor: number;
  familyMonthlyMinor: number;
  familyMembers: number;
}): {
  individualPerPersonMinor: number;
  familyPerPersonMinor: number;
  familyCheaper: boolean;
  savePerPersonMinor: number;
} {
  assertMinor(options.individualMonthlyMinor);
  assertMinor(options.familyMonthlyMinor);
  if (!Number.isInteger(options.familyMembers) || options.familyMembers < 2) {
    throw new Error("Aile planı kişi sayısı geçersiz.");
  }

  const familyPerPersonMinor = roundRatio(
    BigInt(options.familyMonthlyMinor),
    BigInt(options.familyMembers),
  );
  const savePerPersonMinor =
    options.individualMonthlyMinor - familyPerPersonMinor;

  return {
    individualPerPersonMinor: options.individualMonthlyMinor,
    familyPerPersonMinor,
    familyCheaper: familyPerPersonMinor < options.individualMonthlyMinor,
    savePerPersonMinor,
  };
}

export function shareReminderText(options: {
  serviceName: string;
  planName: string;
  shareLabel: string;
  dateLabel: string;
}): string {
  return `${options.serviceName} ${options.planName} payın ${options.shareLabel}, ödeme ${options.dateLabel}`;
}

export function whatsappShareHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
