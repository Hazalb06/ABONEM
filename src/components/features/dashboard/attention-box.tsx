"use client";

import Link from "next/link";

import { ServiceAvatar } from "@/components/features/service-avatar";
import { StatusCue } from "@/components/features/status-cue";
import { daysUntil } from "@/lib/dashboard";
import { formatDate, formatRelative } from "@/lib/format";
import type { DashboardSubscription } from "@/server/queries/dashboard";
import { useT } from "@/components/i18n-provider";

type AttentionBoxProps = {
  trials: DashboardSubscription[];
  unused: DashboardSubscription[];
  resumes?: DashboardSubscription[];
};

export function AttentionBox({
  trials,
  unused,
  resumes = [],
}: AttentionBoxProps) {
  const t = useT();
  const empty =
    trials.length === 0 && unused.length === 0 && resumes.length === 0;

  return (
    <section
      aria-labelledby="dikkat-baslik"
      className="bg-card ring-foreground/10 min-h-48 rounded-xl p-4 ring-1"
    >
      <h2 id="dikkat-baslik" className="text-lg font-semibold">
        {t("Dikkat")}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {t("Biten denemeler, dönüş tarihi gelenler ve kullanılmayanlar")}
      </p>
      {empty ? (
        <p className="text-muted-foreground mt-4 text-sm">
          {t(
            "Şu an dikkat etmen gereken bir deneme veya uzun süredir kullanılmayan abonelik yok.",
          )}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {resumes.map((item) => (
            <li key={`resume-${item.id}`}>
              <Link
                href={`/abonelikler/${item.id}`}
                className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg p-1 focus-visible:ring-3 focus-visible:outline-none"
              >
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t(item.name)}</p>
                  <StatusCue tone="warning">{t("Dönüş tarihi geldi")}</StatusCue>
                  {item.resumeDate ? (
                    <p className="text-muted-foreground text-sm">
                      {formatDate(item.resumeDate, t.locale)}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
          {trials.map((item) => (
            <li key={`trial-${item.id}`}>
              <Link
                href={`/abonelikler/${item.id}`}
                className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg p-1 focus-visible:ring-3 focus-visible:outline-none"
              >
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t(item.name)}</p>
                  <StatusCue tone="warning">
                    {item.trialEndsAt && daysUntil(item.trialEndsAt) === 1
                      ? t("Yarın para çekecekler")
                      : t("Deneme bitiyor")}
                  </StatusCue>
                  {item.trialEndsAt ? (
                    <p className="text-muted-foreground text-sm">
                      {formatDate(item.trialEndsAt, t.locale)} ·{" "}
                      {formatRelative(item.trialEndsAt, undefined, t.locale)}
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
                className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg p-1 focus-visible:ring-3 focus-visible:outline-none"
              >
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t(item.name)}</p>
                  <StatusCue tone="danger">
                    {t("Uzun süredir kullanılmadı")}
                  </StatusCue>
                  {item.lastUsedAt ? (
                    <p className="text-muted-foreground text-sm">
                      {t("Son kullanım {zaman}", {
                        zaman: formatRelative(
                          item.lastUsedAt,
                          undefined,
                          t.locale,
                        ),
                      })}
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
