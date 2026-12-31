"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { ShareSpotButton } from "@/components/parking/ShareSpotButton";
import { WalkBack } from "@/components/parking/WalkBack";
import { endParkingSession } from "@/lib/actions/parking";
import { formatDayAndTime } from "@/lib/format";
import type { TranslationKey } from "@/lib/i18n/strings";
import type { ParkingSession, Vehicle } from "@/lib/types";

const ParkingBayStage = dynamic(
  () =>
    import("@/components/three/ParkingBayStage").then(
      (module) => module.ParkingBayStage,
    ),
  { ssr: false },
);

function buildTip(
  session: ParkingSession,
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string,
) {
  const parts: string[] = [];

  if (session.floor_level) {
    parts.push(t("find.headLevel", { level: session.floor_level }));
  }

  if (session.bay_code && session.zone) {
    parts.push(
      t("find.bayInZone", { bay: session.bay_code, zone: session.zone }),
    );
  } else if (session.bay_code) {
    parts.push(t("find.bayOnly", { bay: session.bay_code }));
  } else if (session.zone) {
    parts.push(t("find.zoneOnly", { zone: session.zone }));
  }

  if (session.note) parts.push(t("find.lookOut", { note: session.note }));

  return parts.join(" ") || t("find.tipDefault");
}

export function FindMyCarView({
  session,
  vehicle,
}: {
  session: ParkingSession;
  vehicle: Vehicle | null;
}) {
  const { t } = useLanguage();
  const [found, setFound] = useState(false);

  // The offline page is a cached shell, so the last spot has to be on the
  // device itself. Written on every visit, read with no connection.
  useEffect(() => {
    if (session.latitude === null || session.longitude === null) return;
    try {
      localStorage.setItem(
        "parky:last-spot",
        JSON.stringify({
          place: session.place_name,
          floor: session.floor_level,
          zone: session.zone,
          bay: session.bay_code,
          note: session.note,
          photo: session.photo_url,
          savedAt: session.started_at,
        }),
      );
    } catch {
      // Storage full or blocked — the page still works online.
    }
  }, [session]);

  const isActive = !session.ended_at;
  const vehicleName =
    vehicle?.nickname?.trim() ||
    (vehicle ? `${vehicle.make} ${vehicle.model}` : "Your vehicle");
  const bayZone =
    [
      session.bay_code ? t("find.bayAndZone", { bay: session.bay_code }) : null,
      session.zone ? t("find.zonePart", { zone: session.zone }) : null,
    ]
      .filter(Boolean)
      .join(" • ") ||
    (session.floor_level
      ? `${t("find.level")} ${session.floor_level}`
      : t("find.savedSpot"));

  const directionsHref =
    session.latitude !== null && session.longitude !== null
      ? `https://www.google.com/maps/dir/?api=1&destination=${session.latitude},${session.longitude}`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(session.place_name)}`;

  const stat = (label: string, value: string, accent = false, mono = false) => (
    <div
      className={`flex flex-col items-center rounded-md p-3 text-center lg:p-4 ${
        accent ? "bg-pale" : "bg-canvas"
      }`}
    >
      <span
        className={`font-sans text-label-sm ${accent ? "text-berry" : "text-ink-variant"}`}
      >
        {label}
      </span>
      <span
        className={
          mono
            ? "mt-1 font-mono text-mono-md tabular-nums text-ink"
            : `font-display text-headline-md ${accent ? "text-berry" : "text-ink"}`
        }
      >
        {value}
      </span>
    </div>
  );

  const actions = (
    <>
      <a
        href={directionsHref}
        target="_blank"
        rel="noreferrer"
        className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
      >
        <Icon name="directions" className="h-5 w-5" />
        <span>{t("find.getDirections")}</span>
      </a>

      <ShareSpotButton session={session} />

      <div className="grid grid-cols-2 gap-gutter-sm">
        {session.photo_url ? (
          <a
            href={session.photo_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-pale px-gutter-md py-2.5 font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
          >
            <Icon name="camera" className="h-[18px] w-[18px]" />
            <span>{t("find.viewPhotos")}</span>
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-pale px-gutter-md py-2.5 font-sans text-label-lg text-berry/50"
          >
            <Icon name="camera" className="h-[18px] w-[18px]" />
            <span>{t("find.noPhotos")}</span>
          </span>
        )}

        {isActive ? (
          <button
            type="button"
            onClick={() => setFound(true)}
            className="press inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-surface px-gutter-md py-2.5 font-sans text-label-lg text-ink shadow-card transition-colors hover:bg-pale"
          >
            <Icon
              name="check-circle"
              className="h-[18px] w-[18px] text-success-strong"
            />
            <span>{t("find.carFound")}</span>
          </button>
        ) : (
          <Link
            href="/home"
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-surface px-gutter-md py-2.5 font-sans text-label-lg text-ink shadow-card transition-colors hover:bg-pale"
          >
            <Icon name="home" className="h-[18px] w-[18px]" />
            <span>{t("find.backHome")}</span>
          </Link>
        )}
      </div>
    </>
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm lg:gap-gutter-md">
          <Link
            href="/home"
            aria-label={t("find.backToHome")}
            className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              {t("find.title")}
            </h1>
            <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
              {t("find.subtitle")}
            </p>
          </div>
        </div>

        <span
          role="status"
          className={`hidden shrink-0 items-center rounded-full px-3 py-1 font-sans text-label-sm lg:inline-flex ${
            isActive ? "bg-success text-ink" : "bg-pale text-berry"
          }`}
        >
          {isActive ? t("find.activeSession") : t("find.completed")}
        </span>
      </header>

      <div className="flex flex-col gap-gutter-md lg:grid lg:grid-cols-12 lg:items-start lg:gap-gutter-lg">
        {/* Left column */}
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          <section
            aria-label={t("find.tip")}
            className="flex items-center gap-gutter-md rounded-xl bg-pale p-gutter-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-helpful.png"
              alt="PARKY pointing toward your parked car"
              width={1024}
              height={1024}
              className="h-20 w-20 shrink-0 rounded-lg bg-surface object-cover shadow-card"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-sans text-label-sm text-berry">
                {t("find.tip")}
              </span>
              <p className="font-sans text-body-md text-pretty text-ink">
                {buildTip(session, t)}
              </p>
            </div>
          </section>

          <article className="flex items-center gap-gutter-md rounded-xl bg-surface p-3.5 shadow-card lg:p-gutter-md">
            {vehicle?.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.photo_url}
                alt={vehicleName}
                className="h-16 w-20 shrink-0 rounded-md bg-canvas object-cover lg:h-20 lg:w-24"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-16 w-20 shrink-0 items-center justify-center rounded-md bg-canvas text-berry lg:h-20 lg:w-24"
              >
                <Icon name="car" className="h-7 w-7" />
              </span>
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 className="truncate font-sans text-title-md text-ink">
                {vehicleName}
              </h2>
              <p className="truncate font-sans text-body-md text-ink-variant">
                {vehicle
                  ? `${vehicle.make} ${vehicle.model}`
                  : t("find.vehicleUnavailable")}
              </p>
              <span className="font-mono text-mono-md tabular-nums text-berry">
                {vehicle?.plate ?? "—"}
              </span>
            </div>
          </article>

          {session.photo_url ? (
            <article className="hidden flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card lg:flex">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-title-md text-ink">
                  {t("find.savedPhoto")}
                </h2>
                <Icon name="images" className="h-5 w-5 text-berry" />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={session.photo_url}
                alt={`Saved photo of ${session.place_name}`}
                className="h-44 w-full rounded-lg bg-pale object-cover"
              />
              {session.note ? (
                <p className="font-sans text-body-md text-ink-variant">
                  {session.note}
                </p>
              ) : null}
            </article>
          ) : null}
        </div>

        {/* Right column: location */}
        <section
          aria-label="Saved parking location"
          className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-ambient lg:col-span-7 lg:p-gutter-lg"
        >
          <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 className="truncate font-display text-headline-md text-ink">
                {session.place_name}
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                {session.address || t("find.savedWith")}
              </p>
              <span className="mt-1 flex flex-wrap items-center gap-2 font-sans text-label-sm tabular-nums text-ink-variant">
                <span>
                  {t("find.savedAt", {
                    when: formatDayAndTime(session.started_at),
                  })}
                </span>
                {session.fee_cents !== null ? (
                  <span className="rounded-full bg-pale px-2 py-0.5 font-mono text-[11px] text-berry">
                    {t("find.paid")}{" "}
                    {new Intl.NumberFormat("en-MY", {
                      style: "currency",
                      currency: "MYR",
                    }).format(session.fee_cents / 100)}
                  </span>
                ) : null}
              </span>
            </div>

            <span
              role="status"
              className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 font-sans text-label-sm lg:hidden ${
                isActive ? "bg-success text-ink" : "bg-pale text-berry"
              }`}
            >
              {isActive ? t("find.active") : t("find.completed")}
            </span>

            <span className="hidden shrink-0 rounded-full bg-pale px-3 py-1 font-sans text-label-sm tabular-nums text-berry lg:inline-flex">
              {bayZone}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm lg:gap-gutter-md">
            {stat(t("find.level"), session.floor_level || "—")}
            {stat(t("home.zone"), session.zone || "—", true)}
            {stat(t("home.bay"), session.bay_code || "—", false, true)}
          </div>

          {/* Interactive 3D view of the saved bay */}
          <ParkingBayStage
            carColour={vehicle?.colour ?? null}
            chips={[bayZone]}
            className="h-48 w-full lg:h-64"
          />

          {session.latitude !== null && session.longitude !== null ? (
            <WalkBack
              target={{ lat: session.latitude, lng: session.longitude }}
              placeName={session.place_name}
            />
          ) : null}

          {session.photo_url ? (
            <a
              href={session.photo_url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-gutter-sm rounded-md bg-canvas p-2.5 transition-colors hover:bg-pale lg:hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={session.photo_url}
                alt={`Saved photo of ${session.place_name}`}
                className="h-12 w-16 shrink-0 rounded-sm object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-sans text-label-lg text-ink">
                  {t("find.savedPhoto")}
                </span>
                <span className="block truncate font-sans text-body-md text-ink-variant">
                  {session.note || t("find.tapToView")}
                </span>
              </span>
              <Icon name="images" className="h-5 w-5 shrink-0 text-berry" />
            </a>
          ) : null}

          {/* Desktop actions */}
          <div className="hidden flex-wrap items-center gap-gutter-md pt-2 lg:flex">
            <a
              href={directionsHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 min-w-[180px] flex-1 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
            >
              <Icon name="directions" className="h-5 w-5" />
              <span>{t("find.getDirections")}</span>
            </a>

            <ShareSpotButton session={session} />

            {isActive ? (
              <button
                type="button"
                onClick={() => setFound(true)}
                className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-pale px-gutter-lg py-3 font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
              >
                <Icon name="check-circle" className="h-5 w-5" />
                <span>{t("find.carFound")}</span>
              </button>
            ) : (
              <Link
                href="/home"
                className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-pale px-gutter-lg py-3 font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
              >
                <Icon name="home" className="h-5 w-5" />
                <span>{t("find.backHome")}</span>
              </Link>
            )}
          </div>
        </section>

        {/* Mobile actions */}
        <section
          aria-label={t("find.getDirections")}
          className="flex flex-col gap-gutter-sm lg:hidden"
        >
          {actions}
        </section>
      </div>

      {/* Car Found confirmation */}
      {found ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="found-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-page-margin"
        >
          <div className="flex w-full max-w-sm flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg text-center shadow-ambient">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-hero.png"
              alt=""
              width={1024}
              height={1024}
              className="h-28 w-28 rounded-lg bg-pale object-cover"
            />
            <div className="flex flex-col gap-1">
              <h2
                id="found-title"
                className="font-display text-headline-lg-mobile text-ink lg:text-headline-md"
              >
                {t("find.foundTitle")}
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                {t("find.foundCopy")}
              </p>
            </div>

            <form
              action={endParkingSession.bind(null, session.id, "home")}
              className="w-full"
            >
              <button
                type="submit"
                className="press inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
              >
                {t("find.done")}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setFound(false)}
              className="font-sans text-label-lg text-berry underline-offset-2 hover:underline"
            >
              {t("find.stillLooking")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
