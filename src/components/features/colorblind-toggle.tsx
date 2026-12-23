"use client";

import { useSyncExternalStore } from "react";

import { StatusCue } from "@/components/features/status-cue";
import {
  COLORBLIND_CLASS,
  isColorblindEnabled,
  setColorblindEnabled,
} from "@/lib/colorblind";
import { useT } from "@/components/i18n-provider";

const CHANGE_EVENT = "abonem-colorblind-change";

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  return () => window.removeEventListener(CHANGE_EVENT, onStoreChange);
}

function getSnapshot() {
  return document.documentElement.classList.contains(COLORBLIND_CLASS);
}

function getServerSnapshot() {
  return false;
}

export function ColorblindToggle() {
  const t = useT();
  const enabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p id="renk-koru-baslik" className="text-sm font-medium">
            {t("Renk körü dostu renkler")}
          </p>
          <p className="text-muted-foreground mt-1 text-sm text-pretty">
            {t(
              "Kâr, zarar ve uyarı mavi, turuncu ve sarıyla ayrılır. İkon ve yazı aynı kalır.",
            )}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-labelledby="renk-koru-baslik"
          className="bg-muted focus-visible:ring-ring colorblind:bg-primary relative h-11 w-16 shrink-0 rounded-full focus-visible:ring-3 focus-visible:outline-none"
          onClick={() => {
            setColorblindEnabled(!isColorblindEnabled());
            window.dispatchEvent(new Event(CHANGE_EVENT));
          }}
        >
          <span className="bg-card colorblind:translate-x-5 absolute top-1 left-1 size-9 rounded-full shadow-sm" />
          <span className="sr-only">{enabled ? t("Açık") : t("Kapalı")}</span>
        </button>
      </div>
      <ul className="flex flex-wrap gap-3">
        <li>
          <StatusCue tone="success">{t("Kâr")}</StatusCue>
        </li>
        <li>
          <StatusCue tone="danger">{t("Zarar")}</StatusCue>
        </li>
        <li>
          <StatusCue tone="warning">{t("Uyarı")}</StatusCue>
        </li>
      </ul>
    </section>
  );
}
