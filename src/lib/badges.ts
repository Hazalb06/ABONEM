export const BADGE_KEYS = [
  "ilk-adim",
  "para-avcisi",
  "kullanim-takipcisi",
  "davetci",
  "butce-bekcisi",
] as const;

export type BadgeKey = (typeof BADGE_KEYS)[number];

export const BADGE_COPY: Record<
  BadgeKey,
  { title: string; description: string }
> = {
  "ilk-adim": {
    title: "İlk adım",
    description: "İlk aboneliğini ekledin.",
  },
  "para-avcisi": {
    title: "Para Avcısı",
    description: "Bir aboneliği iptal ettin.",
  },
  "kullanim-takipcisi": {
    title: "Kullanım takipçisi",
    description: "Bir aboneliği kullandığını işaretledin.",
  },
  davetci: {
    title: "Davetçi",
    description: "Davet ettiğin kişi e-postasını doğruladı.",
  },
  "butce-bekcisi": {
    title: "Bütçe bekçisi",
    description: "Aylık harcama hedefini kaydettin.",
  },
};

export function isBadgeKey(value: string): value is BadgeKey {
  return (BADGE_KEYS as readonly string[]).includes(value);
}

export function badgesEarnedFromActions(input: {
  subscriptionCount: number;
  cancelledCount: number;
  usageLogCount: number;
  successfulInviteCount: number;
  hasBudget: boolean;
}): BadgeKey[] {
  const earned: BadgeKey[] = [];
  if (input.subscriptionCount > 0) {
    earned.push("ilk-adim");
  }
  if (input.cancelledCount > 0) {
    earned.push("para-avcisi");
  }
  if (input.usageLogCount > 0) {
    earned.push("kullanim-takipcisi");
  }
  if (input.successfulInviteCount > 0) {
    earned.push("davetci");
  }
  if (input.hasBudget) {
    earned.push("butce-bekcisi");
  }
  return earned;
}
