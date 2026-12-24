import { SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getT } from "@/server/i18n";

export async function SuggestionPreview() {
  const t = await getT();

  return (
    <ul className="flex flex-col gap-3">
      <li className="bg-card ring-foreground/10 rounded-xl p-4 ring-1">
        <div className="flex items-center gap-2">
          <SparklesIcon className="text-primary size-4" aria-hidden="true" />
          <p className="font-medium">{t("Daha ucuz plana geçmeyi düşünebilirsin")}</p>
        </div>
        <p className="text-muted-foreground mt-2 text-sm">
          {t("Neden?")} {t("Katalogdaki başka bir plan daha uygun görünüyor.")}
        </p>
        <p className="text-success mt-2 text-sm font-medium">
          {t("Aylık tasarruf")}
        </p>
        <Badge variant="secondary">{t("YZ önerisi")}</Badge>
      </li>
    </ul>
  );
}
