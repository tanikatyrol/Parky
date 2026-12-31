"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export type HistoryItem = {
  id: string;
  place: string;
  note: string | null;
  vehicleName: string | null;
  spot: string;
  photoUrl: string | null;
  meta: string;
  /** What was paid, already formatted; null when the driver skipped it. */
  fee: string | null;
  isActive: boolean;
  vehicleKey: string | null;
};

export type VehicleFilter = { key: string; label: string };

type Filter = { key: string; label: string };

export function HistoryBoard({
  items,
  vehicles,
}: {
  items: HistoryItem[];
  vehicles: VehicleFilter[];
}) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("all");

  const filters: Filter[] = useMemo(
    () => [
      { key: "all", label: t("history.filterAll") },
      { key: "active", label: t("history.filterActive") },
      { key: "completed", label: t("history.filterCompleted") },
      ...vehicles.map((vehicle) => ({
        key: vehicle.key,
        label: vehicle.label,
      })),
    ],
    [t, vehicles],
  );

  const visible = items.filter((item) => {
    if (filter === "all") return true;
    if (filter === "active") return item.isActive;
    if (filter === "completed") return !item.isActive;
    return item.vehicleKey === filter;
  });

  return (
    <section
      aria-label={t("history.boardAria")}
      className="flex flex-col gap-gutter-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <h2 className="font-display text-headline-md text-ink">
            {t("history.boardTitle")}
          </h2>
          <span
            className="font-sans text-label-sm tabular-nums text-ink-variant lg:rounded-full lg:bg-pale lg:px-2.5 lg:py-0.5 lg:text-berry"
            aria-live="polite"
          >
            {t(
              visible.length === 1
                ? "history.sessionOne"
                : "history.sessionMany",
              { n: visible.length },
            )}
          </span>
        </div>

        <div className="flex w-full items-center gap-gutter-sm overflow-x-auto pb-1 lg:w-auto lg:flex-wrap lg:overflow-visible lg:pb-0">
          {filters.map((chip) => {
            const active = chip.key === filter;
            return (
              <button
                key={chip.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip.key)}
                className={`shrink-0 rounded-full px-4 font-sans text-label-sm transition-colors duration-[120ms] ${
                  active
                    ? "min-h-10 bg-berry text-white"
                    : "min-h-10 bg-surface text-ink-variant shadow-card hover:bg-pale"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex items-center gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
          >
            <Icon name="clock" className="h-5 w-5" />
          </span>
          <p className="font-sans text-body-md text-ink-variant">
            {t("history.noMatch")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-sm lg:grid-cols-2 lg:gap-gutter-md">
          {visible.map((item) => (
            <Link
              key={item.id}
              href={`/parking/${item.id}`}
              className="flex items-center gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card transition-colors duration-[120ms] hover:bg-pale"
            >
              {item.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.photoUrl}
                  alt={t("history.photoAlt", { place: item.place })}
                  className="h-16 w-16 shrink-0 rounded-md bg-pale object-cover lg:h-20 lg:w-20"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-canvas text-berry lg:h-20 lg:w-20"
                >
                  <Icon name="pin" className="h-7 w-7" />
                </span>
              )}

              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center justify-between gap-gutter-xs">
                  <span className="truncate font-sans text-title-md text-ink">
                    {item.place}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-sans text-label-sm lg:px-2.5 ${
                      item.isActive
                        ? "bg-success text-ink"
                        : "bg-pale text-berry"
                    }`}
                  >
                    {item.isActive
                      ? t("history.activeBadge")
                      : t("history.completedBadge")}
                  </span>
                </span>

                <span className="truncate font-sans text-body-md text-ink-variant">
                  {[item.vehicleName, item.spot].filter(Boolean).join(" • ")}
                </span>

                <span className="flex flex-wrap items-center gap-1.5 font-sans text-label-sm tabular-nums text-ink-variant">
                  <span>{item.meta}</span>
                  {item.fee ? (
                    <span className="rounded-full bg-pale px-2 py-0.5 font-mono text-[11px] text-berry">
                      {item.fee}
                    </span>
                  ) : null}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
