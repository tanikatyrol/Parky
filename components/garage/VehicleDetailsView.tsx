import Link from "next/link";
import { DeleteVehicleForm } from "@/components/garage/DeleteVehicleForm";
import { LazyVehicleStage } from "@/components/three/LazyStages";
import { Icon } from "@/components/icons/Icon";
import { formatDate, formatDay } from "@/lib/format";
import type { ParkingSession, Vehicle } from "@/lib/types";
import { getTranslator } from "@/lib/i18n/server";
import { colourText, vehicleTypeText } from "@/lib/i18n/labels";
import type { Translator } from "@/lib/i18n/strings";

export type HistoryRow = Pick<
  ParkingSession,
  | "id"
  | "place_name"
  | "address"
  | "floor_level"
  | "zone"
  | "note"
  | "bay_code"
  | "started_at"
  | "ended_at"
>;

function spotLabelMobile(session: HistoryRow, t: Translator) {
  return (
    [
      session.floor_level
        ? t("garage.floorLabel", { level: session.floor_level })
        : null,
      session.zone?.trim() || null,
      session.bay_code,
    ]
      .filter(Boolean)
      .join(" • ") || t("garage.sessionFallback")
  );
}

function spotLabelDesktop(session: HistoryRow, t: Translator) {
  const zone = session.zone?.trim();
  const zoneLabel = zone
    ? /zone/i.test(zone)
      ? zone
      : t("garage.zoneLabel", { zone })
    : null;
  const bay = session.bay_code?.trim();
  const bayLabel = bay
    ? /^bay\b/i.test(bay)
      ? bay
      : t("garage.bayLabel", { bay })
    : null;

  return (
    [
      session.floor_level
        ? t("garage.floorLabel", { level: session.floor_level })
        : null,
      zoneLabel,
      bayLabel,
    ]
      .filter(Boolean)
      .join(" • ") ||
    session.address ||
    t("garage.sessionFallback")
  );
}

function BackButton({ label }: { label: string }) {
  return (
    <Link
      href="/garage"
      aria-label={label}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
    >
      <Icon name="arrow-left" className="h-[22px] w-[22px]" />
    </Link>
  );
}

function VehiclePhoto({
  vehicle,
  className,
}: {
  vehicle: Vehicle;
  className: string;
}) {
  if (vehicle.photo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={vehicle.photo_url}
        alt={`${vehicle.make} ${vehicle.model}`}
        className={`${className} bg-canvas object-cover`}
      />
    );
  }

  return (
    <LazyVehicleStage
      colour={vehicle.colour}
      label={`${vehicle.make} ${vehicle.model}`}
      className={className}
      iconClassName="h-12 w-12 lg:h-14 lg:w-14"
    />
  );
}

function DefaultBadge({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      className={`absolute right-3 top-3 inline-flex items-center rounded-full bg-pale px-3 py-1 font-sans text-label-sm text-berry shadow-card ${className}`}
    >
      {label}
    </span>
  );
}

export async function VehicleDetailsView({
  vehicle,
  history,
  totalSessions,
}: {
  vehicle: Vehicle;
  history: HistoryRow[];
  totalSessions: number;
}) {
  const { t } = await getTranslator();
  const name = vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`;
  const typeLabel = vehicleTypeText(t, vehicle.vehicle_type);
  const colourLabel = colourText(t, vehicle.colour) || "—";

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* ------------------------------ Mobile header ------------------------------ */}
      <header className="flex items-center justify-between gap-gutter-sm lg:hidden">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <BackButton label={t("garage.backToGarage")} />
          <h1 className="truncate font-display text-headline-lg-mobile text-ink">
            {t("garage.detailsTitle")}
          </h1>
        </div>
        <Link
          href={`/garage/${vehicle.id}/edit`}
          aria-label={t("garage.editVehicle")}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-berry shadow-card transition-colors duration-[120ms] hover:bg-pale"
        >
          <Icon name="edit" className="h-5 w-5" />
        </Link>
      </header>

      {/* ----------------------------- Desktop header ------------------------------ */}
      <header className="hidden flex-wrap items-center justify-between gap-gutter-md lg:flex">
        <div className="flex min-w-0 items-center gap-gutter-md">
          <BackButton label={t("garage.backToGarage")} />
          <div className="min-w-0">
            <h1 className="truncate font-display text-headline-lg text-ink">
              {name}
            </h1>
            <p className="font-sans text-body-lg text-ink-variant">
              {vehicle.make} {vehicle.model} • {typeLabel}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-gutter-sm">
          <Link
            href={`/garage/${vehicle.id}/edit`}
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-pale px-gutter-lg font-sans text-label-lg text-berry transition-colors duration-[120ms] hover:bg-pale-high"
          >
            <Icon name="edit" className="h-[18px] w-[18px]" />
            <span>{t("garage.editVehicle")}</span>
          </Link>
          <DeleteVehicleForm
            size="page"
            vehicleId={vehicle.id}
            vehicleName={name}
          />
        </div>
      </header>

      <div className="flex flex-col gap-gutter-md lg:grid lg:grid-cols-12 lg:items-start lg:gap-gutter-lg">
        {/* --------------------------- Vehicle card (mobile) --------------------------- */}
        <article className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:hidden">
          <div className="relative h-48 overflow-hidden rounded-lg">
            <VehiclePhoto vehicle={vehicle} className="h-full w-full" />
            {vehicle.is_default ? (
              <DefaultBadge label={t("garage.default")} />
            ) : null}
          </div>

          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="min-w-0">
              <h2 className="truncate font-display text-headline-md text-ink">
                {name}
              </h2>
              <p className="truncate font-sans text-body-md text-ink-variant">
                {vehicle.make} {vehicle.model}
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-canvas px-3 py-1 font-mono text-mono-md tabular-nums text-berry">
              {vehicle.plate}
            </span>
          </div>

          <dl className="grid grid-cols-3 gap-gutter-sm border-t border-line pt-3">
            <div className="flex min-w-0 flex-col">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.type")}
              </dt>
              <dd className="truncate font-sans text-title-md text-ink">
                {typeLabel || "—"}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.colour")}
              </dt>
              <dd className="truncate font-sans text-title-md text-ink">
                {colourLabel}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.sessions")}
              </dt>
              <dd className="font-sans text-title-md tabular-nums text-ink">
                {totalSessions}
              </dd>
            </div>
          </dl>
        </article>

        {/* -------------------------- Vehicle card (desktop) --------------------------- */}
        <article className="hidden flex-col gap-gutter-md rounded-xl bg-surface p-gutter-lg shadow-card lg:col-span-5 lg:flex">
          <div className="relative h-60 overflow-hidden rounded-lg">
            <VehiclePhoto vehicle={vehicle} className="h-full w-full" />
            {vehicle.is_default ? (
              <DefaultBadge label={t("garage.default")} />
            ) : null}
          </div>

          <dl className="grid grid-cols-2 gap-gutter-md pt-2">
            <div className="flex flex-col rounded-md bg-canvas p-3">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.registration")}
              </dt>
              <dd className="mt-0.5 font-mono text-mono-md tabular-nums text-berry">
                {vehicle.plate}
              </dd>
            </div>
            <div className="flex flex-col rounded-md bg-canvas p-3">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.colour")}
              </dt>
              <dd className="mt-0.5 truncate font-sans text-title-md text-ink">
                {colourLabel}
              </dd>
            </div>
            <div className="flex flex-col rounded-md bg-canvas p-3">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.typeLong")}
              </dt>
              <dd className="mt-0.5 truncate font-sans text-title-md text-ink">
                {typeLabel || "—"}
              </dd>
            </div>
            <div className="flex flex-col rounded-md bg-canvas p-3">
              <dt className="font-sans text-label-sm text-ink-variant">
                {t("garage.savedSessions")}
              </dt>
              <dd className="mt-0.5 font-sans text-title-md tabular-nums text-ink">
                {totalSessions}
              </dd>
            </div>
          </dl>
        </article>

        {/* --------------------------- Parking history (mobile) -------------------------- */}
        <section
          aria-label={t("garage.historyAria")}
          className="flex flex-col gap-gutter-sm lg:hidden"
        >
          <h2 className="font-display text-headline-md text-ink">
            {t("garage.history")}
          </h2>

          {history.length === 0 ? (
            <div className="flex items-center gap-gutter-md rounded-lg bg-surface p-3.5 shadow-card">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
              >
                <Icon name="clock" className="h-5 w-5" />
              </span>
              <div className="flex flex-col">
                <h3 className="font-sans text-title-md text-ink">
                  {t("garage.noSessions")}
                </h3>
                <p className="font-sans text-body-md text-ink-variant">
                  {t("garage.noSessionsCopy")}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {history.slice(0, 2).map((session) => (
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
                        {spotLabelMobile(session, t)}
                      </p>
                    </div>
                  </div>

                  {session.ended_at ? (
                    <span className="shrink-0 font-sans text-label-sm tabular-nums text-ink-variant">
                      {formatDay(session.ended_at)}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-success px-2.5 py-0.5 font-sans text-label-sm text-ink">
                      {t("garage.active")}
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* -------------------------- Parking history (desktop) -------------------------- */}
        <section
          aria-label={t("garage.historyAria")}
          className="hidden flex-col gap-gutter-md rounded-xl bg-surface p-gutter-lg shadow-card lg:col-span-7 lg:flex"
        >
          <h2 className="font-display text-headline-md text-ink">
            {t("garage.historyFor", { name })}
          </h2>

          {history.length === 0 ? (
            <div className="flex items-center gap-gutter-md rounded-lg bg-canvas p-4">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
              >
                <Icon name="clock" className="h-[22px] w-[22px]" />
              </span>
              <p className="font-sans text-body-md text-ink-variant">
                {t("garage.noSessionsForVehicle")}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {history.map((session) => (
                <article
                  key={session.id}
                  className="flex items-center justify-between gap-gutter-md rounded-lg bg-canvas p-4"
                >
                  <div className="flex min-w-0 items-center gap-gutter-md">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-pale text-berry"
                    >
                      <Icon name="pin" className="h-[22px] w-[22px]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-sans text-title-md text-ink">
                        {session.place_name}
                      </h3>
                      <p className="truncate font-sans text-body-md text-ink-variant">
                        {spotLabelDesktop(session, t)}
                      </p>
                    </div>
                  </div>

                  {session.ended_at ? (
                    <span className="shrink-0 font-sans text-label-sm tabular-nums text-ink-variant">
                      {formatDate(session.ended_at)}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-success px-2.5 py-1 font-sans text-label-sm text-ink">
                      {t("garage.active")}
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ------------------------------ Mobile actions -------------------------------- */}
      <div className="grid grid-cols-2 gap-gutter-sm lg:hidden">
        <Link
          href={`/garage/${vehicle.id}/edit`}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-pale px-gutter-md font-sans text-label-lg text-berry transition-colors duration-[120ms] hover:bg-pale-high"
        >
          <Icon name="edit" className="h-[18px] w-[18px]" />
          <span>{t("garage.editVehicle")}</span>
        </Link>
        <DeleteVehicleForm
          size="page"
          vehicleId={vehicle.id}
          vehicleName={name}
        />
      </div>
    </div>
  );
}
