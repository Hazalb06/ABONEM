import Link from "next/link";

import { ServiceAvatar } from "@/components/features/service-avatar";
import { StatusCue } from "@/components/features/status-cue";
import { formatDate, formatRelative } from "@/lib/format";
import type { DashboardSubscription } from "@/server/queries/dashboard";

type AttentionBoxProps = {
  trials: DashboardSubscription[];
  unused: DashboardSubscription[];
};

export function AttentionBox({ trials, unused }: AttentionBoxProps) {
  const empty = trials.length === 0 && unused.length === 0;

  return (
    <section
      aria-labelledby="dikkat-baslik"
      className="min-h-48 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <h2 id="dikkat-baslik" className="text-lg font-semibold">
        Dikkat
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Biten denemeler ve uzun süredir kullanılmayanlar
      </p>
      {empty ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Şu an dikkat etmen gereken bir deneme yok. Kullanım takibi başlayınca
          uzun süredir kullanmadıkların da burada görünür.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {trials.map((item) => (
            <li key={`trial-${item.id}`}>
              <Link
                href={`/abonelikler/${item.id}`}
                className="flex min-h-11 items-center gap-3 rounded-lg p-1 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <StatusCue tone="warning">Deneme bitiyor</StatusCue>
                  {item.trialEndsAt ? (
                    <p className="text-sm text-muted-foreground">
                      {formatDate(item.trialEndsAt)} ·{" "}
                      {formatRelative(item.trialEndsAt)}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
          {unused.map((item) => (
            <li key={`unused-${item.id}`}>
              <Link
                href={`/abonelikler/${item.id}`}
                className="flex min-h-11 items-center gap-3 rounded-lg p-1 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <StatusCue tone="danger">Uzun süredir kullanılmadı</StatusCue>
                  {item.lastUsedAt ? (
                    <p className="text-sm text-muted-foreground">
                      Son kullanım {formatRelative(item.lastUsedAt)}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
