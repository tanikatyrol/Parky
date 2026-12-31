"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { formatDayAndTime } from "@/lib/format";
import type { ParkingSession, Vehicle } from "@/lib/types";

function Stat({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="font-sans text-label-sm text-ink-variant">{label}</dt>
      <dd
        className={`truncate ${mono ? "font-mono text-mono-md text-berry" : "font-sans text-title-md text-ink"}`}
      >
        {value}
      </dd>
    </div>
  );
}

export function ActiveSessionCard({
  session,
  vehicle,
}: {
  session: ParkingSession | null;
  vehicle: Vehicle | null;
}) {
  const { t } = useLanguage();

  if (!session) {
    return (
      <section aria-label={t("home.activeAria")} className="lg:h-full">
        <article className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-soft lg:p-gutter-lg">
          <header className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-pale px-2.5 py-0.5 font-sans text-label-sm text-berry">
                {t("home.nothingParked")}
              </span>
              <h2 className="mt-1 font-display text-headline-md text-ink">
                {t("home.whereCar")}
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                {t("home.whereCarCopy")}
              </p>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-helpful.png"
              alt=""
              width={1024}
              height={1024}
              className="h-16 w-16 shrink-0 rounded-lg bg-pale object-cover lg:h-20 lg:w-20"
            />
          </header>

          <Link
            href="/parking/save"
            className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
          >
            <Icon name="add-location" className="h-5 w-5" strokeWidth={2} />
            <span>{t("home.saveMyParking")}</span>
          </Link>
        </article>
      </section>
    );
  }

  const vehicleName =
    vehicle?.nickname?.trim() ||
    (vehicle ? `${vehicle.make} ${vehicle.model}` : t("home.noVehicle"));

  return (
    <section aria-label={t("home.activeAria")} className="lg:h-full">
      <article className="flex h-full flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-ambient lg:p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-0.5 font-sans text-label-sm text-ink"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-ink/70"
                  aria-hidden="true"
                />
                {t("home.parked")}
              </span>
              <span className="font-sans text-label-sm tabular-nums text-ink-variant">
                {formatDayAndTime(session.started_at)}
              </span>
            </div>

            <h2 className="mt-1 font-display text-headline-md text-ink">
              {t("home.yourCarParked")}
            </h2>
            <p className="truncate font-sans text-title-md text-berry">
              {session.place_name}
            </p>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot-hero.png"
            alt=""
            width={1024}
            height={1024}
            className="h-16 w-16 shrink-0 rounded-lg bg-pale object-cover lg:h-20 lg:w-20"
          />
        </header>

        <div className="flex flex-col gap-gutter-sm rounded-md bg-canvas p-3 lg:p-4">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="truncate font-sans text-label-lg text-ink">
              {vehicleName}
            </span>
            <span className="shrink-0 font-mono text-mono-md tabular-nums text-ink-variant">
              {vehicle?.plate ?? "—"}
            </span>
          </div>

          <dl className="grid grid-cols-3 gap-gutter-sm border-t border-line pt-2">
            <Stat label={t("home.floor")} value={session.floor_level ?? "—"} />
            <Stat label={t("home.zone")} value={session.zone?.trim() || "—"} />
            <Stat label={t("home.bay")} value={session.bay_code ?? "—"} mono />
          </dl>
        </div>

        <Link
          href={`/parking/${session.id}`}
          className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
        >
          <Icon name="car" className="h-5 w-5" />
          <span>{t("home.findMyCar")}</span>
        </Link>
      </article>
    </section>
  );
}
