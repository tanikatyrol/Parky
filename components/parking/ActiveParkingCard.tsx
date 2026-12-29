import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import {
  endParkingSession,
  undoEndParkingSession,
} from "@/lib/actions/parking";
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
      <span className="font-sans text-label-sm text-ink-variant">{label}</span>
      <span
        className={
          mono
            ? "truncate font-mono text-mono-md tabular-nums text-berry"
            : "truncate font-sans text-title-md text-ink"
        }
      >
        {value}
      </span>
    </div>
  );
}

function EndSessionButton({
  sessionId,
  className,
}: {
  sessionId: string;
  className: string;
}) {
  return (
    <form
      action={endParkingSession.bind(null, sessionId, "history")}
      className="w-full lg:w-auto"
    >
      <button type="submit" className={className}>
        <Icon name="check-circle" className="h-5 w-5" />
        <span>End Parking Session</span>
      </button>
    </form>
  );
}

export function ActiveParkingCard({
  session,
  vehicle,
}: {
  session: ParkingSession;
  vehicle: Vehicle | null;
}) {
  const vehicleName =
    vehicle?.nickname?.trim() ||
    (vehicle ? `${vehicle.make} ${vehicle.model}` : "Your vehicle");
  const plate = vehicle?.plate ?? "—";
  const subtitle =
    session.note?.trim() || session.address || "Saved with PARKY";

  return (
    <section aria-label="Active parking session">
      {/* Mobile */}
      <article className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-ambient lg:hidden">
        <header className="flex items-start justify-between gap-gutter-sm">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-0.5 font-sans text-label-sm text-ink"
              >
                Active Now
              </span>
              <span className="font-sans text-label-sm tabular-nums text-ink-variant">
                {formatDayAndTime(session.started_at)}
              </span>
            </div>
            <h2 className="mt-1 truncate font-display text-headline-md text-ink">
              {session.place_name}
            </h2>
            <p className="truncate font-sans text-body-md text-ink-variant">
              {subtitle}
            </p>
          </div>

          {session.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.photo_url}
              alt={`${session.place_name} parking bay`}
              className="h-16 w-16 shrink-0 rounded-lg bg-pale object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-pale text-berry"
            >
              <Icon name="car" className="h-7 w-7" />
            </span>
          )}
        </header>

        <div className="flex flex-col gap-gutter-sm rounded-md bg-canvas p-3">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="truncate font-sans text-label-lg text-ink">
              {vehicleName}
            </span>
            <span className="shrink-0 font-mono text-mono-md tabular-nums text-ink-variant">
              {plate}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-gutter-sm border-t border-line pt-2">
            <Stat label="Floor" value={session.floor_level || "—"} />
            <Stat label="Zone" value={session.zone || "—"} />
            <Stat label="Bay" value={session.bay_code || "—"} mono />
          </div>
        </div>

        <footer className="flex flex-col gap-gutter-sm">
          <Link
            href={`/parking/${session.id}`}
            className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
          >
            <Icon name="car" className="h-5 w-5" />
            <span>Find My Car</span>
          </Link>

          <EndSessionButton
            sessionId={session.id}
            className="press inline-flex min-h-11 w-full items-center justify-center gap-gutter-sm rounded-lg bg-pale px-gutter-md py-2.5 font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
          />
        </footer>
      </article>

      {/* Desktop */}
      <article className="hidden grid-cols-12 items-center gap-gutter-lg rounded-xl bg-surface p-gutter-lg shadow-ambient lg:grid">
        {session.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={session.photo_url}
            alt={`${session.place_name} parking bay`}
            className="col-span-4 h-52 w-full rounded-lg bg-pale object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="col-span-4 flex h-52 w-full items-center justify-center rounded-lg bg-canvas text-berry"
          >
            <Icon name="car" className="h-12 w-12" />
          </span>
        )}

        <div className="col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  role="status"
                  className="inline-flex items-center rounded-full bg-success px-2.5 py-0.5 font-sans text-label-sm text-ink"
                >
                  Active Now
                </span>
                <span className="font-sans text-label-sm tabular-nums text-ink-variant">
                  {formatDayAndTime(session.started_at)}
                </span>
              </div>
              <h2 className="mt-1 truncate font-display text-headline-md text-ink">
                {session.place_name}
              </h2>
              <p className="truncate font-sans text-body-md text-ink-variant">
                {subtitle} • {vehicleName} ({plate})
              </p>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-hero.png"
              alt=""
              width={1024}
              height={1024}
              className="h-14 w-14 shrink-0 rounded-lg bg-pale object-cover"
            />
          </div>

          <div className="grid grid-cols-3 gap-gutter-md rounded-md bg-canvas p-4">
            <Stat label="Floor" value={session.floor_level || "—"} />
            <Stat label="Zone" value={session.zone || "—"} />
            <Stat label="Bay" value={session.bay_code || "—"} mono />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <Link
              href={`/parking/${session.id}`}
              className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
            >
              <Icon name="car" className="h-5 w-5" />
              <span>Find My Car</span>
            </Link>

            <EndSessionButton
              sessionId={session.id}
              className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-pale px-gutter-lg py-3 font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
            />
          </div>
        </div>
      </article>
    </section>
  );
}

export function SessionEndedBanner({ session }: { session: ParkingSession }) {
  return (
    <section
      role="status"
      aria-label="Session completed"
      className="flex flex-wrap items-center justify-between gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:p-gutter-lg"
    >
      <div className="flex min-w-0 items-center gap-gutter-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascot-wave.png"
          alt=""
          width={1024}
          height={1024}
          className="h-14 w-14 shrink-0 rounded-lg bg-pale object-cover"
        />
        <div className="min-w-0">
          <h2 className="font-sans text-title-md text-ink">
            Session completed!
          </h2>
          <p className="truncate font-sans text-body-md text-ink-variant">
            {session.place_name} has been moved to your parking history.
          </p>
        </div>
      </div>

      <form
        action={undoEndParkingSession.bind(null, session.id)}
        className="shrink-0"
      >
        <button
          type="submit"
          className="min-h-10 rounded-md bg-pale px-3 font-sans text-label-sm text-berry transition-colors hover:bg-pale-high lg:min-h-11 lg:rounded-lg lg:px-gutter-md lg:text-label-lg"
        >
          Undo
        </button>
      </form>
    </section>
  );
}
