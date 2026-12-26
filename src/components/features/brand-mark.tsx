import Image from "next/image";

/** Marka işareti: Bekçi kedi. Yanında her zaman "Abonem" yazar, bu yüzden süs sayılır. */
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Image
        src="/icons/abonem-yuz.svg"
        alt=""
        width={28}
        height={28}
        unoptimized
        className="size-7 shrink-0"
      />
      <span className={compact ? "sr-only" : undefined}>Abonem</span>
    </span>
  );
}
