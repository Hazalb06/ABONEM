import { TriangleAlertIcon } from "lucide-react";

import type { OverlapWarning } from "@/lib/value";
import { getT } from "@/server/i18n";

export async function OverlapWarnings({
  overlaps,
}: {
  overlaps: OverlapWarning[];
}) {
  const t = await getT();
  if (overlaps.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="cift-odeme-baslik"
      className="border-warning/40 bg-warning/10 flex flex-col gap-2 rounded-xl border p-4"
    >
      <h2
        id="cift-odeme-baslik"
        className="text-warning flex items-center gap-2 text-lg font-semibold"
      >
        <TriangleAlertIcon className="size-5" aria-hidden="true" />
        {t("Aynı şeye iki kere ödüyorsun")}
      </h2>
      <ul className="flex flex-col gap-2 text-sm">
        {overlaps.map((item) => (
          <li key={item.groupId}>
            {t(
              "{servisler} benzer işe yarıyor. Birini bırakmayı düşünebilirsin.",
              {
                servisler: item.names.join(", "),
              },
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
