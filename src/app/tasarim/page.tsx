import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DesignGallery } from "@/app/tasarim/design-gallery";

export const metadata: Metadata = {
  title: "Tasarım",
  robots: { index: false, follow: false },
};

export default function DesignPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <main id="icerik">
      <DesignGallery />
    </main>
  );
}
