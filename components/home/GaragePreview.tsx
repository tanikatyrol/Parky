"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { Vehicle } from "@/lib/types";

export function GaragePreview({ vehicle }: { vehicle: Vehicle | null }) {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("home.garage")}
      className="flex flex-col gap-gutter-sm lg:col-span-5"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-display text-headline-md text-ink">
          {t("home.garage")}
        </h2>
        <Link
          href="/garage"
          className="font-sans text-label-lg text-berry underline-offset-4 hover:underline"
        >
          {t("home.viewGarage")}
        </Link>
      </div>

      {vehicle ? (
        <article className="flex items-center gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card">
          {vehicle.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.photo_url}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="h-20 w-24 shrink-0 rounded-md bg-canvas object-cover lg:h-[88px] lg:w-28"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-20 w-24 shrink-0 items-center justify-center rounded-md bg-canvas text-berry lg:h-[88px] lg:w-28"
            >
              <Icon name="car" className="h-8 w-8" />
            </span>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-gutter-xs">
              <h3 className="truncate font-sans text-title-md text-ink">
                {vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`}
              </h3>
              {vehicle.is_default ? (
                <span className="shrink-0 rounded-full bg-pale px-2.5 py-0.5 font-sans text-label-sm text-berry">
                  {t("home.default")}
                </span>
              ) : null}
            </div>

            <p className="truncate font-sans text-body-md text-ink-variant">
              {vehicle.make} {vehicle.model}
            </p>

            <div className="mt-0.5 flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-md tabular-nums text-ink">
                {vehicle.plate}
              </span>
              {vehicle.colour ? (
                <span className="inline-flex items-center gap-1 font-sans text-label-sm text-ink-variant lg:hidden">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 rounded-full border border-line bg-surface"
                  />
                  {vehicle.colour}
                </span>
              ) : null}
            </div>
          </div>
        </article>
      ) : (
        <Link
          href="/garage"
          className="flex items-center gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card transition-colors hover:bg-pale"
        >
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
          >
            <Icon name="plus" className="h-6 w-6" strokeWidth={2} />
          </span>
          <span className="flex flex-col">
            <span className="font-sans text-title-md text-ink">
              {t("home.addFirst")}
            </span>
            <span className="font-sans text-body-md text-ink-variant">
              {t("home.addFirstCopy")}
            </span>
          </span>
        </Link>
      )}
    </section>
  );
}
