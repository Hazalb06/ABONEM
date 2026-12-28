import { isBadgeKey, type BadgeKey } from "@/lib/badges";
import { getT } from "@/server/i18n";
import type { Translator } from "@/lib/i18n/translate";

function badgeTitle(t: Translator, key: BadgeKey): string {
  switch (key) {
    case "ilk-adim":
      return t("İlk adım");
    case "para-avcisi":
      return t("Para Avcısı");
    case "kullanim-takipcisi":
      return t("Kullanım takipçisi");
    case "davetci":
      return t("Davetçi");
    case "butce-bekcisi":
      return t("Bütçe bekçisi");
  }
}

function badgeDescription(t: Translator, key: BadgeKey): string {
  switch (key) {
    case "ilk-adim":
      return t("İlk aboneliğini ekledin.");
    case "para-avcisi":
      return t("Bir aboneliği iptal ettin.");
    case "kullanim-takipcisi":
      return t("Bir aboneliği kullandığını işaretledin.");
    case "davetci":
      return t("Davet ettiğin kişi e-postasını doğruladı.");
    case "butce-bekcisi":
      return t("Aylık harcama hedefini kaydettin.");
  }
}

export async function BadgeList({
  badges,
}: {
  badges: Array<{ badgeKey: string }>;
}) {
  const t = await getT();
  const earned = badges.filter((item) => isBadgeKey(item.badgeKey));

  return (
    <section className="bg-card ring-foreground/10 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Rozetler")}</h2>
      {earned.length === 0 ? (
        <p className="text-muted-foreground mt-2 text-sm text-pretty">
          {t("Henüz rozetin yok. Abonelik ekleyince veya iptal edince gelir.")}
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {earned.map((item) => {
            if (!isBadgeKey(item.badgeKey)) {
              return null;
            }
            return (
              <li key={item.badgeKey} className="bg-muted rounded-lg p-3">
                <p className="font-medium">{badgeTitle(t, item.badgeKey)}</p>
                <p className="text-muted-foreground text-sm text-pretty">
                  {badgeDescription(t, item.badgeKey)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
