"use client";

import { useSyncExternalStore } from "react";

import { StatusCue } from "@/components/features/status-cue";
import {
  COLORBLIND_CLASS,
  isColorblindEnabled,
  setColorblindEnabled,
} from "@/lib/colorblind";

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
  const enabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p id="renk-koru-baslik" className="text-sm font-medium">
            Renk körü dostu renkler
          </p>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">
            Kâr, zarar ve uyarı mavi, turuncu ve sarıyla ayrılır. İkon ve yazı
            aynı kalır.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-labelledby="renk-koru-baslik"
          className="relative h-11 w-16 shrink-0 rounded-full bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none colorblind:bg-primary"
          onClick={() => {
            setColorblindEnabled(!isColorblindEnabled());
            window.dispatchEvent(new Event(CHANGE_EVENT));
          }}
        >
          <span className="absolute top-1 left-1 size-9 rounded-full bg-card shadow-sm colorblind:translate-x-5" />
          <span className="sr-only">{enabled ? "Açık" : "Kapalı"}</span>
        </button>
      </div>
      <ul className="flex flex-wrap gap-3">
        <li>
          <StatusCue tone="success">Kâr</StatusCue>
        </li>
        <li>
          <StatusCue tone="danger">Zarar</StatusCue>
        </li>
        <li>
          <StatusCue tone="warning">Uyarı</StatusCue>
        </li>
      </ul>
    </section>
  );
}
