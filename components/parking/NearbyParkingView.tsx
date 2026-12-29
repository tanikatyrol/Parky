"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import {
  NEARBY_FILTERS,
  type NearbyFilter,
  type NearbyLot,
} from "@/lib/data/nearby";

const MOBILE_GRID = {
  backgroundImage:
    "linear-gradient(to right, #F2D6E0 1px, transparent 1px), linear-gradient(to bottom, #F2D6E0 1px, transparent 1px)",
  backgroundSize: "20% 33.333%",
};

const DESKTOP_GRID = {
  backgroundImage:
    "linear-gradient(to right, #F2D6E0 1px, transparent 1px), linear-gradient(to bottom, #F2D6E0 1px, transparent 1px)",
  backgroundSize: "16.666% 25%",
};

function MapPill({
  label,
  solid = false,
  size = "sm",
}: {
  label: string;
  solid?: boolean;
  size?: "sm" | "md";
}) {
  const sizing =
    size === "md"
      ? "gap-1.5 px-4 py-2 font-sans text-label-lg"
      : "gap-1 px-3 py-1.5 font-sans text-label-sm";
  return (
    <span
      className={`inline-flex items-center rounded-full shadow-ambient ${sizing} ${
        solid ? "bg-berry text-white" : "bg-surface text-berry"
      }`}
    >
      <Icon name="pin" className="h-4 w-4" strokeWidth={2} />
      {label}
    </span>
  );
}

function metaLine(lot: NearbyLot, variant: "short" | "long") {
  const features = lot.features.map((f) =>
    variant === "short" ? f.short : f.label,
  );
  return [`${lot.distance} away`, ...features].join(" • ");
}

function NearbyCard({ lot }: { lot: NearbyLot }) {
  const plenty = lot.baysFree >= 30;

  return (
    <article className="flex flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card">
      <div className="flex items-start justify-between gap-gutter-sm">
        <div className="min-w-0">
          <h2 className="font-sans text-title-md text-ink">{lot.name}</h2>
          <p className="font-sans text-body-md text-ink-variant lg:hidden">
            {metaLine(lot, "short")}
          </p>
          <p className="hidden font-sans text-body-md text-ink-variant lg:block">
            {metaLine(lot, "long")}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 font-sans text-label-sm tabular-nums ${
            plenty ? "bg-success text-ink" : "bg-pale text-berry"
          }`}
        >
          {lot.baysFree} bays free
        </span>
      </div>

      <div className="flex items-center justify-between gap-gutter-sm border-t border-line pt-2">
        <span className="font-mono text-mono-md tabular-nums text-berry">
          {lot.rate}
        </span>
        <Link
          href={`/parking/save?place=${encodeURIComponent(lot.name)}`}
          className={`inline-flex min-h-10 items-center gap-1 rounded-lg px-4 font-sans text-label-sm transition-colors duration-[120ms] lg:gap-1.5 ${
            lot.featured
              ? "bg-berry text-white hover:bg-berry-600"
              : "bg-pale text-berry hover:bg-pale-high"
          }`}
        >
          <Icon name="add-location" className="h-4 w-4" strokeWidth={2} />
          Park &amp; Save
        </Link>
      </div>
    </article>
  );
}

export function NearbyParkingView({ lots }: { lots: NearbyLot[] }) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<NearbyFilter>("all");

  const needle = query.trim().toLowerCase();
  const visible = lots.filter((lot) => {
    const matchesFilter = filter === "all" || lot.tags.includes(filter);
    if (!matchesFilter) return false;
    if (!needle) return true;
    return (
      lot.name.toLowerCase().includes(needle) ||
      lot.tags.some((tag) => tag.includes(needle)) ||
      lot.features.some((f) => f.label.toLowerCase().includes(needle))
    );
  });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
          <Link
            href="/home"
            aria-label="Back to Home"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </Link>
          <div>
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              <span className="lg:hidden">Nearby Parking</span>
              <span className="hidden lg:inline">Find Nearby Parking</span>
            </h1>
            <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
              <span className="lg:hidden">
                Available bays around Mid Valley City
              </span>
              <span className="hidden lg:inline">
                Live bay availability around Mid Valley City.
              </span>
            </p>
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-secondary"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search mall, street, or zone..."
            aria-label="Search nearby parking"
            className="min-h-12 w-full rounded-lg border border-line bg-surface pl-11 pr-4 font-sans text-body-md text-ink placeholder:text-ink-secondary shadow-card focus:border-berry focus:outline-none focus:ring-2 focus:ring-pink/25"
          />
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter nearby parking"
        className="flex flex-nowrap items-center gap-gutter-sm overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible"
      >
        {NEARBY_FILTERS.map((chip) => {
          const active = chip.key === filter;
          return (
            <button
              key={chip.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(chip.key)}
              className={`min-h-10 shrink-0 rounded-full px-4 font-sans text-label-sm transition-colors duration-[120ms] ${
                active
                  ? "bg-berry text-white"
                  : "bg-surface text-ink-variant shadow-card hover:bg-pale"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-gutter-md lg:col-span-6">
          <section
            aria-label="Nearby parking map"
            className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-line bg-surface shadow-card lg:h-80 lg:shadow-ambient"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-40 lg:hidden"
              style={MOBILE_GRID}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden opacity-40 lg:block"
              style={DESKTOP_GRID}
            />

            <div className="relative z-10 flex items-center gap-gutter-lg lg:hidden">
              <MapPill label="Mid Valley (42)" solid />
              <MapPill label="Gardens (18)" />
            </div>

            <div className="relative z-10 hidden flex-col items-center gap-gutter-md lg:flex">
              <MapPill label="Mid Valley Megamall • 42 bays" solid size="md" />
              <div className="flex items-center gap-gutter-md">
                <MapPill label="The Gardens (18)" />
                <MapPill label="KL Eco City (31)" />
              </div>
            </div>
          </section>

          <section
            aria-label="PARKY nearby tip"
            className="flex items-center gap-gutter-sm rounded-xl bg-pale p-3.5 lg:gap-gutter-md lg:p-gutter-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-helpful.png"
              alt="Helpful PARKY"
              width={1024}
              height={1024}
              className="h-12 w-12 shrink-0 rounded-lg bg-surface object-cover lg:h-16 lg:w-16"
            />
            <div>
              <span className="hidden font-sans text-label-sm text-berry lg:block">
                PARKY Tip
              </span>
              <p className="font-sans text-body-md text-ink">
                Mid Valley Zone Pink has the most open covered bays right now!
              </p>
            </div>
          </section>
        </div>

        <section
          aria-label="Nearby parking locations"
          id="nearby-list"
          className="flex flex-col gap-gutter-sm lg:col-span-6 lg:gap-gutter-md"
        >
          {visible.map((lot) => (
            <NearbyCard key={lot.id} lot={lot} />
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
                No parking matched
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                Try another search, or clear the filter to see everything
                nearby.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="mt-1 inline-flex min-h-10 items-center rounded-lg bg-pale px-4 font-sans text-label-sm text-berry hover:bg-pale-high"
              >
                Clear filters
              </button>
            </div>
          ) : null}

          <p role="status" className="sr-only">
            {`${visible.length} parking ${visible.length === 1 ? "location" : "locations"} shown`}
          </p>
        </section>
      </div>
    </div>
  );
}
