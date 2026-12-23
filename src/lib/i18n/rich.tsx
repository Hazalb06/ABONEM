import { Fragment, type ReactNode } from "react";

import type { Translator } from "@/lib/i18n/translate";

type RichValue = ReactNode | ((chunk: string) => ReactNode);

/** Cümle içine bağlantı veya tutar koyar: "{tutar} eklenir", "<a>metin</a>". */
export function rich(
  t: Translator,
  text: string,
  values: Record<string, RichValue>,
): ReactNode {
  const parts = t(text).split(/(<(\w+)>.*?<\/\2>|\{\w+\})/g);

  return parts.map((part, index) => {
    // Bölmede yakalanan etiket adı ayrı parça olarak gelir; atlanır.
    if (index % 3 === 2 || !part) {
      return null;
    }
    const tag = /^<(\w+)>(.*)<\/\1>$/.exec(part);
    if (tag) {
      const render = values[tag[1] ?? ""];
      return (
        <Fragment key={index}>
          {typeof render === "function" ? render(tag[2] ?? "") : tag[2]}
        </Fragment>
      );
    }
    const slot = /^\{(\w+)\}$/.exec(part);
    if (slot) {
      const value = values[slot[1] ?? ""];
      return (
        <Fragment key={index}>
          {typeof value === "function" ? null : value}
        </Fragment>
      );
    }
    return part;
  });
}
