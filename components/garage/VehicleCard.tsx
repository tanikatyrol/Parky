import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { DeleteVehicleForm } from "@/components/garage/DeleteVehicleForm";
import { LazyVehicleStage } from "@/components/three/LazyStages";
import { setDefaultVehicle } from "@/lib/actions/vehicles";
import { colourToHex, formatDay } from "@/lib/format";
import { getTranslator } from "@/lib/i18n/server";
import { colourText, vehicleTypeText } from "@/lib/i18n/labels";
import type { Translator } from "@/lib/i18n/strings";
import type { Vehicle } from "@/lib/types";

export type VehicleStatus = {
  activePlace: string | null;
  lastParkedAt: string | null;
};

function vehicleName(vehicle: Vehicle) {
  return vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`;
}

function detailLine(vehicle: Vehicle, t: Translator) {
  return `${vehicle.make} ${vehicle.model} • ${vehicleTypeText(t, vehicle.vehicle_type)}`;
}

function Thumb({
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
      iconClassName="h-8 w-8 lg:h-10 lg:w-10"
    />
  );
}

function ColourSwatch({
  colour,
  size = "h-3 w-3",
}: {
  colour: string;
  size?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block ${size} rounded-full border border-line`}
      style={{ backgroundColor: colourToHex(colour) }}
    />
  );
}

const actionBase =
  "inline-flex min-h-10 items-center justify-center gap-1 rounded-md px-2 font-sans text-label-sm transition-colors duration-[120ms] lg:min-h-11 lg:gap-1.5 lg:px-3";

export async function VehicleCard({
  vehicle,
  status,
}: {
  vehicle: Vehicle;
  status: VehicleStatus;
}) {
  const name = vehicleName(vehicle);
  const { t } = await getTranslator();

  return (
    <>
      {/* ------------------------------ Mobile ------------------------------ */}
      <article className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:hidden">
        <div className="flex items-center gap-gutter-md">
          <Thumb vehicle={vehicle} className="h-20 w-24 shrink-0 rounded-md" />

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-gutter-xs">
              <h2 className="truncate font-sans text-title-md text-ink">
                {name}
              </h2>
              {vehicle.is_default ? (
                <span
                  role="status"
                  className="shrink-0 rounded-full bg-pale px-2.5 py-0.5 font-sans text-label-sm text-berry"
                >
                  {t("garage.default")}
                </span>
              ) : (
                <form
                  action={setDefaultVehicle.bind(null, vehicle.id)}
                  className="shrink-0"
                >
                  <button
                    type="submit"
                    className="font-sans text-label-sm text-berry underline-offset-2 hover:underline"
                  >
                    {t("garage.setDefault")}
                  </button>
                </form>
              )}
            </div>

            <p className="truncate font-sans text-body-md text-ink-variant">
              {detailLine(vehicle, t)}
            </p>

            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-md tabular-nums text-ink">
                {vehicle.plate}
              </span>
              {vehicle.colour ? (
                <span className="inline-flex min-w-0 items-center gap-1 font-sans text-label-sm text-ink-variant">
                  <ColourSwatch colour={vehicle.colour} />
                  <span className="truncate">
                    {colourText(t, vehicle.colour)}
                  </span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <footer className="grid grid-cols-3 gap-gutter-sm border-t border-line pt-3">
          <Link
            href={`/garage/${vehicle.id}`}
            className={`${actionBase} bg-pale text-berry hover:bg-pale-high`}
          >
            <Icon name="eye" className="h-4 w-4" />
            <span>{t("garage.details")}</span>
          </Link>
          <Link
            href={`/garage/${vehicle.id}/edit`}
            className={`${actionBase} bg-canvas text-ink hover:bg-pale`}
          >
            <Icon name="edit" className="h-4 w-4" />
            <span>{t("garage.edit")}</span>
          </Link>
          <DeleteVehicleForm vehicleId={vehicle.id} vehicleName={name} />
        </footer>
      </article>

      {/* ------------------------------ Desktop ----------------------------- */}
      <article className="hidden h-full flex-col justify-between gap-gutter-md rounded-xl bg-surface p-gutter-lg shadow-card lg:flex">
        <div className="flex flex-col gap-gutter-md">
          <div className="relative h-48 overflow-hidden rounded-lg bg-canvas">
            {vehicle.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.photo_url}
                alt={`${vehicle.make} ${vehicle.model}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center text-berry"
              >
                <Icon name="car" className="h-12 w-12" />
              </span>
            )}

            {vehicle.is_default ? (
              <span
                role="status"
                className="absolute right-3 top-3 inline-flex items-center rounded-full bg-pale px-3 py-1 font-sans text-label-sm text-berry shadow-card"
              >
                {t("garage.default")}
              </span>
            ) : (
              <form
                action={setDefaultVehicle.bind(null, vehicle.id)}
                className="absolute right-3 top-3"
              >
                <button
                  type="submit"
                  className="rounded-full bg-surface px-3 py-1 font-sans text-label-sm text-berry shadow-card transition-colors duration-[120ms] hover:bg-pale"
                >
                  {t("garage.setDefault")}
                </button>
              </form>
            )}
          </div>

          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-headline-md text-ink">{name}</h2>
              <p className="font-sans text-body-md text-ink-variant">
                {detailLine(vehicle, t)}
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-canvas px-3 py-1 font-mono text-mono-md tabular-nums text-ink">
              {vehicle.plate}
            </span>
          </div>

          <div className="flex items-center gap-gutter-md">
            {vehicle.colour ? (
              <span className="inline-flex items-center gap-1.5 font-sans text-label-sm text-ink-variant">
                <ColourSwatch colour={vehicle.colour} size="h-3.5 w-3.5" />
                <span>{colourText(t, vehicle.colour)}</span>
              </span>
            ) : null}

            {status.activePlace ? (
              <span className="rounded-full bg-success px-2.5 py-0.5 font-sans text-label-sm text-ink">
                {t("garage.parkedAt", { place: status.activePlace })}
              </span>
            ) : status.lastParkedAt ? (
              <span className="font-sans text-label-sm text-ink-variant">
                {t("garage.lastParked", {
                  when: formatDay(status.lastParkedAt),
                })}
              </span>
            ) : (
              <span className="font-sans text-label-sm text-ink-variant">
                {t("garage.notParked")}
              </span>
            )}
          </div>
        </div>

        <footer className="grid grid-cols-3 gap-gutter-sm border-t border-line pt-gutter-md">
          <Link
            href={`/garage/${vehicle.id}`}
            className={`${actionBase} bg-pale text-berry hover:bg-pale-high`}
          >
            <Icon name="eye" className="h-4 w-4" />
            <span>{t("garage.details")}</span>
          </Link>
          <Link
            href={`/garage/${vehicle.id}/edit`}
            className={`${actionBase} bg-canvas text-ink hover:bg-pale`}
          >
            <Icon name="edit" className="h-4 w-4" />
            <span>{t("garage.edit")}</span>
          </Link>
          <DeleteVehicleForm vehicleId={vehicle.id} vehicleName={name} />
        </footer>
      </article>
    </>
  );
}
