"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { formatDay } from "@/lib/format";
import type { ParkingSession, Vehicle } from "@/lib/types";

function spotSummary(
  session: ParkingSession,
  vehicle: Vehicle | undefined,
  fallback: string,
) {
  const vehicleName =
    vehicle?.nickname?.trim() ||
    (vehicle ? `${vehicle.make} ${vehicle.model}` : null);
  const spot = [session.floor_level, session.zone?.trim(), session.bay_code]
    .filter(Boolean)
    .join(", ");

  return [vehicleName, spot].filter(Boolean).join(" • ") || fallback;
}

export function RecentActivity({
  sessions,
  vehiclesById,
}: {
  sessions: ParkingSession[];
  vehiclesById: Record<string, Vehicle>;
}) {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("home.recent")}
      className="flex flex-col gap-gutter-sm lg:col-span-7"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-display text-headline-md text-ink">
          {t("home.recent")}
        </h2>
        <Link
          href="/history"
          className="font-sans text-label-lg text-berry underline-offset-4 hover:underline"
        >
          {t("home.viewHistory")}
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="flex items-center gap-gutter-md rounded-lg bg-surface p-3.5 shadow-card">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
          >
            <Icon name="clock" className="h-5 w-5" />
          </span>
          <div className="flex flex-col">
            <h3 className="font-sans text-title-md text-ink">
              {t("home.noSessions")}
            </h3>
            <p className="font-sans text-body-md text-ink-variant">
              {t("home.noSessionsCopy")}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-sm">
          {sessions.map((session) => (
            <article
              key={session.id}
              className="flex items-center justify-between gap-gutter-sm rounded-lg bg-surface p-3.5 shadow-card"
            >
              <div className="flex min-w-0 items-center gap-gutter-sm">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
                >
                  <Icon name="pin" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-sans text-title-md text-ink">
                    {session.place_name}
                  </h3>
                  <p className="truncate font-sans text-body-md text-ink-variant">
                    {spotSummary(
                      session,
                      session.vehicle_id
                        ? vehiclesById[session.vehicle_id]
                        : undefined,
                      t("home.sessionFallback"),
                    )}
                  </p>
                </div>
              </div>

              <span className="shrink-0 font-sans text-label-sm tabular-nums text-ink-variant">
                {formatDay(session.ended_at ?? session.started_at)}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
