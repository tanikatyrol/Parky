"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";

type Point = { lat: number; lng: number };

const EARTH_RADIUS_M = 6_371_000;

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

/** Great-circle distance in metres. */
function distanceM(from: Point, to: Point) {
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

/** Compass bearing from `from` to `to`, 0° = north. */
function bearing(from: Point, to: Point) {
  const y = Math.sin(toRad(to.lng - from.lng)) * Math.cos(toRad(to.lat));
  const x =
    Math.cos(toRad(from.lat)) * Math.sin(toRad(to.lat)) -
    Math.sin(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.cos(toRad(to.lng - from.lng));
  return (Math.atan2(y, x) * 180) / Math.PI;
}

function compassPoint(degrees: number) {
  const points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return points[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

function formatMetres(metres: number, hereLabel: string) {
  if (metres < 10) return hereLabel;
  if (metres < 1000) return `${Math.round(metres / 5) * 5} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

/**
 * Walks the driver back to the saved pin using only the phone's own sensors —
 * no network, no tiles, which is exactly what a basement allows.
 */
export function WalkBack({
  target,
  placeName,
}: {
  target: Point;
  placeName: string;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [warmer, setWarmer] = useState<"warmer" | "colder" | null>(null);

  const watchRef = useRef<number | null>(null);
  const lastDistance = useRef<number | null>(null);
  const headingRef = useRef<number | null>(null);
  const positionRef = useRef<Point | null>(null);
  const targetRef = useRef(target);
  targetRef.current = target;

  const stop = useCallback(() => {
    if (watchRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchRef.current);
    }
    watchRef.current = null;
    positionRef.current = null;
    setOpen(false);
    setDistance(null);
    setAccuracy(null);
    setWarmer(null);
    lastDistance.current = null;
  }, []);

  useEffect(
    () => () => {
      if (watchRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchRef.current);
      }
    },
    [],
  );

  // Compass heading, where the phone offers one.
  useEffect(() => {
    if (!open) return;
    const onOrientation = (event: DeviceOrientationEvent) => {
      const ios = (
        event as DeviceOrientationEvent & { webkitCompassHeading?: number }
      ).webkitCompassHeading;
      const next =
        typeof ios === "number"
          ? ios
          : typeof event.alpha === "number"
            ? 360 - event.alpha
            : null;
      if (next === null) return;
      headingRef.current = next;
      setHeading(next);
    };
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
    return () => {
      window.removeEventListener(
        "deviceorientationabsolute",
        onOrientation,
        true,
      );
      window.removeEventListener("deviceorientation", onOrientation, true);
    };
  }, [open]);

  const start = async () => {
    if (!navigator.geolocation) {
      setMessage(t("walk.noGeo"));
      return;
    }

    // iOS only hands over the compass after an explicit tap.
    const orientation = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<"granted" | "denied">;
        })
      | undefined;
    if (orientation?.requestPermission) {
      try {
        await orientation.requestPermission();
      } catch {
        // No compass — distance alone still gets you there.
      }
    }

    setMessage(null);
    setOpen(true);

    watchRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const here = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        positionRef.current = here;
        const next = distanceM(here, targetRef.current);
        setDistance(next);
        setAccuracy(position.coords.accuracy ?? null);

        if (lastDistance.current !== null) {
          const delta = lastDistance.current - next;
          if (Math.abs(delta) > 3) setWarmer(delta > 0 ? "warmer" : "colder");
        }
        lastDistance.current = next;
      },
      (error) => {
        setMessage(
          error.code === error.PERMISSION_DENIED
            ? t("walk.permission")
            : t("walk.lost"),
        );
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 2_000 },
    );
  };

  // The arrow only points somewhere once we know both ends.
  const [arrow, setArrow] = useState<number | null>(null);
  useEffect(() => {
    const here = positionRef.current;
    if (!open || heading === null || !here) {
      setArrow(null);
      return;
    }
    setArrow(bearing(here, targetRef.current) - heading);
  }, [heading, distance, open]);

  return (
    <section className="flex flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pale text-berry">
            <Icon name="directions" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-sans text-title-md text-ink">
              {t("walk.title")}
            </h2>
            <p className="truncate font-sans text-label-sm text-ink-variant">
              {open
                ? distance === null
                  ? t("walk.finding")
                  : t("walk.distanceTo", {
                      distance: formatMetres(distance, t("walk.here")),
                      place: placeName,
                    })
                : t("walk.idle")}
            </p>
          </div>
        </div>

        {open ? (
          <button
            type="button"
            onClick={stop}
            className="shrink-0 rounded-full bg-pale px-3 py-1.5 font-sans text-label-sm text-berry"
          >
            {t("walk.stop")}
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            className="shrink-0 rounded-lg bg-berry px-3.5 py-2 font-sans text-label-sm text-white shadow-card hover:opacity-95"
          >
            {t("walk.start")}
          </button>
        )}
      </div>

      {open ? (
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-md rounded-lg bg-canvas p-3">
            <div
              className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface shadow-card"
              aria-hidden="true"
            >
              <span
                className="text-2xl leading-none text-berry transition-transform duration-200"
                style={{
                  transform: `rotate(${arrow ?? 0}deg)`,
                  display: "inline-block",
                }}
              >
                ↑
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-headline-md tabular-nums text-ink">
                {distance === null
                  ? "—"
                  : formatMetres(distance, t("walk.here"))}
              </p>
              <p className="font-sans text-label-sm text-ink-variant">
                {arrow === null
                  ? t("walk.watch")
                  : t("walk.head", {
                      direction: compassPoint((heading ?? 0) + arrow),
                    })}
                {accuracy !== null ? ` · ±${Math.round(accuracy)} m` : ""}
              </p>
              {warmer ? (
                <p
                  className={`font-sans text-label-sm ${
                    warmer === "warmer"
                      ? "text-success-strong"
                      : "text-ink-variant"
                  }`}
                >
                  {warmer === "warmer" ? t("walk.warmer") : t("walk.colder")}
                </p>
              ) : null}
            </div>
          </div>
          {message ? (
            <p className="font-sans text-label-sm text-error">{message}</p>
          ) : null}
          <p className="font-sans text-label-sm text-ink-secondary">
            {t("walk.offline")}
          </p>
        </div>
      ) : null}
    </section>
  );
}
