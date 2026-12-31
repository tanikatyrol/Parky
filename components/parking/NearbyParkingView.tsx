"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { NearbyMap } from "@/components/parking/NearbyMap";
import {
  formatDistance,
  distanceMeters,
  NEARBY_FILTERS,
  NEARBY_MAP_VIEWPORT,
  type LatLng,
  type NearbyFeed,
  type NearbyFilter,
  type NearbyLot,
} from "@/lib/data/nearby";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { bayCountText, featureText, placeTypeText } from "@/lib/i18n/labels";
import type { TranslationKey, Translator } from "@/lib/i18n/strings";

const FILTER_KEYS: Record<NearbyFilter, TranslationKey> = {
  all: "nearby.filter.all",
  free: "nearby.filter.free",
  covered: "nearby.filter.covered",
  ev: "nearby.filter.ev",
};

type RankedLot = NearbyLot & { distanceM: number | null };

function metaLine(lot: RankedLot, variant: "short" | "long", t: Translator) {
  const features = lot.features.map((f) => featureText(t, f, variant));
  const type = placeTypeText(t, lot.placeType);
  const away =
    lot.distanceM === null
      ? null
      : t("nearby.away", { distance: formatDistance(lot.distanceM) });
  return [away, type, ...features].filter(Boolean).join(" • ");
}

/** What it costs, in the operator's own words when we have them. */
function feeText(lot: NearbyLot, t: Translator) {
  if (lot.rate) return lot.rate;
  if (lot.feeKind === "free") return t("nearby.freeParking");
  if (lot.feeKind === "paid") return t("nearby.paidNoRate");
  return t("nearby.feeNotListed");
}

function NearbyCard({
  lot,
  selected,
  onSelect,
}: {
  lot: RankedLot;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <article
      className={`flex flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md transition-shadow duration-[140ms] ${
        selected ? "shadow-ambient ring-2 ring-berry" : "shadow-card"
      }`}
    >
      <div className="flex items-start justify-between gap-gutter-sm">
        <div className="min-w-0">
          <h2 className="font-sans text-title-md text-ink">{lot.name}</h2>
          <p className="font-sans text-body-md text-ink-variant lg:hidden">
            {metaLine(lot, "short", t)}
          </p>
          <p className="hidden font-sans text-body-md text-ink-variant lg:block">
            {metaLine(lot, "long", t)}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {lot.feeKind === "free" ? (
            <span className="rounded-full bg-success/15 px-2.5 py-0.5 font-sans text-label-sm text-success-strong">
              {t("nearby.free")}
            </span>
          ) : null}
          {lot.capacity ? (
            <span className="rounded-full bg-pale px-2.5 py-0.5 font-sans text-label-sm tabular-nums text-berry">
              {bayCountText(t, lot.capacity)}
            </span>
          ) : lot.parkedNow ? (
            <span className="rounded-full bg-success/15 px-2.5 py-0.5 font-sans text-label-sm tabular-nums text-ink">
              {t("nearby.parkedNow", { n: lot.parkedNow })}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-gutter-sm border-t border-line pt-2">
        <span
          className={`font-mono text-mono-md tabular-nums ${
            lot.feeKind === "free"
              ? "text-success-strong"
              : lot.rate
                ? "text-berry"
                : "text-ink-variant"
          }`}
        >
          {feeText(lot, t)}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelect(lot.id)}
            aria-label={t("nearby.showOnMap", { name: lot.name })}
            aria-pressed={selected}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-pale text-berry transition-colors duration-[120ms] hover:bg-pale-high"
          >
            <Icon name="pin" className="h-4 w-4" strokeWidth={2} />
          </button>
          <Link
            href={`/parking/save?place=${encodeURIComponent(lot.name)}`}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-berry px-4 font-sans text-label-sm text-white transition-colors duration-[120ms] hover:bg-berry-600 lg:gap-1.5"
          >
            <Icon name="add-location" className="h-4 w-4" strokeWidth={2} />
            {t("nearby.parkAndSave")}
          </Link>
        </div>
      </div>
    </article>
  );
}

function SourceNote({
  feed,
  freeCount,
}: {
  feed: NearbyFeed;
  freeCount: number;
}) {
  const { t } = useLanguage();
  const parked = feed.lots.reduce(
    (total, lot) => total + (lot.parkedNow ?? 0),
    0,
  );
  return (
    <p className="flex items-center gap-1.5 font-sans text-label-sm text-ink-variant">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-success"
      />
      {parked > 0
        ? t("nearby.srcWithParked", {
            cars: parked,
            parks: feed.lots.length,
            free: freeCount,
          })
        : t("nearby.srcLive", {
            parks: feed.lots.length,
            free: freeCount,
          })}
    </p>
  );
}

export function NearbyParkingView({ feed }: { feed: NearbyFeed }) {
  const { t } = useLanguage();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<NearbyFilter>("all");
  const [position, setPosition] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationOff, setLocationOff] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationOff(true);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        });
        setLocating(false);
        setLocationOff(false);
      },
      () => {
        setLocating(false);
        setLocationOff(true);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  // Distances are measured from the visitor and nowhere else. Until the browser
  // tells us where they are, nothing gets ranked — PARKY asks instead of
  // quietly pretending they are in some other city.
  const ranked = useMemo<RankedLot[]>(() => {
    if (!position) {
      return feed.lots
        .map((lot) => ({ ...lot, distanceM: null }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return feed.lots
      .map((lot) => ({ ...lot, distanceM: distanceMeters(position, lot) }))
      .sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0));
  }, [feed.lots, position]);

  // Only call somewhere "nearby" if it is within a 20km drive; if the visitor
  // is out of the valley, fall back to the closest six so the screen still works.
  const inRange = ranked.filter(
    (lot) => lot.distanceM !== null && lot.distanceM <= 20_000,
  );
  const pool = !position
    ? ranked
    : inRange.length > 0
      ? inRange
      : ranked.slice(0, 6);

  const needle = query.trim().toLowerCase();
  const visible = pool.filter((lot) => {
    const matchesFilter =
      filter === "all"
        ? true
        : filter === "free"
          ? lot.feeKind === "free"
          : lot.tags.includes(filter);
    if (!matchesFilter) return false;
    if (!needle) return true;
    return (
      lot.name.toLowerCase().includes(needle) ||
      lot.tags.some((tag) => tag.includes(needle)) ||
      lot.features.some((f) => f.label.toLowerCase().includes(needle)) ||
      (lot.rate ?? "").toLowerCase().includes(needle) ||
      (lot.feeKind === "free" && "free".includes(needle))
    );
  });

  const selected = visible.find((lot) => lot.id === selectedId) ?? null;
  const closest = visible[0];
  const freeCount = pool.filter((lot) => lot.feeKind === "free").length;
  const nearestM = pool[0]?.distanceM ?? null;
  const nothingClose = nearestM !== null && nearestM > 5000;
  const awaitingLocation = !position && !locating && locationOff;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
          <Link
            href="/home"
            aria-label={t("nearby.backHome")}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </Link>
          <div>
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              <span className="lg:hidden">{t("nearby.title")}</span>
              <span className="hidden lg:inline">{t("home.nearbyTitle")}</span>
            </h1>
            <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
              {position
                ? t("nearby.subtitleLocated", {
                    n: pool.length,
                    free: freeCount,
                  })
                : t("nearby.subtitleAll", {
                    n: pool.length,
                    free: freeCount,
                  })}
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-gutter-sm lg:w-auto">
          <div className="relative min-w-0 flex-1 lg:w-72 lg:flex-none">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-secondary"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("nearby.searchPlaceholder")}
              aria-label={t("nearby.searchAria")}
              className="min-h-12 w-full rounded-lg border border-line bg-surface pl-11 pr-4 font-sans text-body-md text-ink placeholder:text-ink-variant shadow-card focus:border-berry focus:outline-none focus:ring-2 focus:ring-pink/25"
            />
          </div>
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg border border-line bg-surface px-3 font-sans text-label-sm text-berry shadow-card transition-colors duration-[120ms] hover:bg-pale disabled:opacity-60"
          >
            <Icon name="pin" className="h-4 w-4" strokeWidth={2} />
            <span className="hidden sm:inline">
              {locating
                ? t("nearby.locating")
                : position
                  ? t("nearby.updated")
                  : t("nearby.useLocation")}
            </span>
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label={t("nearby.filterAria")}
        className="flex flex-nowrap items-center gap-gutter-sm overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible"
      >
        {NEARBY_FILTERS.map((chip) => {
          const active = chip.key === filter;
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(chip.key)}
              className={`min-h-10 shrink-0 rounded-full px-4 font-sans text-label-sm transition-colors duration-[120ms] ${
                active
                  ? "bg-berry text-white"
                  : "bg-surface text-ink-variant shadow-card hover:bg-pale"
              }`}
            >
              {t(FILTER_KEYS[chip.key])}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-gutter-md lg:col-span-6">
          <section
            aria-label={t("nearby.mapAria")}
            className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-card lg:shadow-ambient"
          >
            <NearbyMap
              lots={visible}
              origin={position ?? NEARBY_MAP_VIEWPORT}
              located={Boolean(position)}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
              ariaLabel={t("nearby.mapAria")}
              baysLabel={(bays) => bayCountText(t, bays)}
              youLabel={t("nearby.youAreHere")}
              className="h-64 w-full sm:h-72 lg:h-[22rem]"
            />
            <div className="pointer-events-none absolute left-2 top-2 z-[500] rounded-full bg-surface/92 px-2.5 py-1 font-sans text-label-sm text-berry shadow-card backdrop-blur">
              {position ? t("nearby.youAreHere") : t("nearby.allListings")}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <SourceNote feed={feed} freeCount={freeCount} />
            <span className="font-sans text-label-sm text-ink-secondary">
              {t("nearby.attribution")}
            </span>
          </div>

          {nothingClose && visible.length > 0 && nearestM !== null ? (
            <p className="rounded-lg bg-pale px-3 py-2 font-sans text-label-sm text-berry">
              {t("nearby.farNotice", {
                distance: formatDistance(nearestM),
              })}
            </p>
          ) : null}

          {awaitingLocation ? (
            <div className="flex flex-col gap-gutter-sm rounded-xl border border-dashed border-pink-soft bg-canvas px-gutter-md py-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pale text-berry">
                  <Icon name="pin" className="h-5 w-5" strokeWidth={2} />
                </span>
                <div>
                  <p className="font-sans text-title-md text-ink">
                    {t("nearby.askTitle")}
                  </p>
                  <p className="font-sans text-label-sm text-ink-variant">
                    {t("nearby.askCopy")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={locate}
                disabled={locating}
                className="press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-berry px-4 font-sans text-label-lg text-white shadow-card hover:opacity-95 disabled:opacity-60"
              >
                <Icon name="locate" className="h-[18px] w-[18px]" />
                <span>{t("nearby.useLocation")}</span>
              </button>
            </div>
          ) : null}

          <section
            aria-label={t("nearby.tipAria")}
            className="flex items-center gap-gutter-sm rounded-xl bg-pale p-3.5 lg:gap-gutter-md lg:p-gutter-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-helpful.png"
              alt={t("nearby.helpfulAlt")}
              width={1024}
              height={1024}
              className="h-12 w-12 shrink-0 rounded-lg bg-surface object-cover lg:h-16 lg:w-16"
            />
            <div>
              <span className="hidden font-sans text-label-sm text-berry lg:block">
                {t("find.tip")}
              </span>
              <p className="font-sans text-body-md text-ink">
                {!closest
                  ? t("nearby.tipNone")
                  : closest.distanceM === null
                    ? closest.capacity
                      ? t("nearby.tipListedCap", {
                          name: closest.name,
                          capacity: bayCountText(t, closest.capacity),
                        })
                      : t("nearby.tipListedNoCap", { name: closest.name })
                    : closest.capacity
                      ? t("nearby.tipClosestCap", {
                          name: closest.name,
                          distance: formatDistance(closest.distanceM),
                          capacity: bayCountText(t, closest.capacity),
                        })
                      : t("nearby.tipClosestNoCap", {
                          name: closest.name,
                          distance: formatDistance(closest.distanceM),
                        })}
              </p>
            </div>
          </section>
        </div>

        <section
          aria-label={t("nearby.listAria")}
          id="nearby-list"
          className="flex flex-col gap-gutter-sm lg:col-span-6 lg:gap-gutter-md"
        >
          {visible.map((lot) => (
            <NearbyCard
              key={lot.id}
              lot={lot}
              selected={lot.id === selected?.id}
              onSelect={setSelectedId}
            />
          ))}

          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-gutter-sm rounded-xl bg-surface p-gutter-lg text-center shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/mascot-helpful.png"
                alt=""
                width={1024}
                height={1024}
                className="h-16 w-16 rounded-lg bg-pale object-cover"
              />
              <h2 className="font-display text-headline-md text-ink">
                {t("nearby.noMatchTitle")}
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                {t("nearby.noMatchCopy")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="mt-1 inline-flex min-h-10 items-center rounded-lg bg-pale px-4 font-sans text-label-sm text-berry hover:bg-pale-high"
              >
                {t("nearby.clearFilters")}
              </button>
            </div>
          ) : null}

          <p role="status" className="sr-only">
            {t(visible.length === 1 ? "nearby.shownOne" : "nearby.shownMany", {
              n: visible.length,
            })}
          </p>
        </section>
      </div>
    </div>
  );
}
