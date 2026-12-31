import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import {
  ActiveParkingCard,
  SessionEndedBanner,
} from "@/components/parking/ActiveParkingCard";
import {
  HistoryBoard,
  type HistoryItem,
  type VehicleFilter,
} from "@/components/parking/HistoryBoard";
import { Icon } from "@/components/icons/Icon";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import { formatDay, formatDayAndTime, formatDuration } from "@/lib/format";
import { formatMoney } from "@/lib/format-money";
import type { ParkingSession, Vehicle } from "@/lib/types";

export const metadata: Metadata = {
  title: "My Parking",
  description: "Track your active parking session and revisit past spots.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function MyParkingPage({
  searchParams,
}: {
  searchParams: Promise<{ ended?: string; error?: string }>;
}) {
  const { shellUser } = await requireSession("/history");
  const { ended, error } = await searchParams;

  const supabase = await createClient();

  const [sessionsResult, vehiclesResult] = await Promise.all([
    supabase
      .from("parking_sessions")
      .select("*")
      .order("started_at", { ascending: false })
      .limit(40),
    supabase.from("vehicles").select("*"),
  ]);

  const sessions = (sessionsResult.data ?? []) as ParkingSession[];
  const vehicles = (vehiclesResult.data ?? []) as Vehicle[];
  const vehiclesById = Object.fromEntries(
    vehicles.map((vehicle) => [vehicle.id, vehicle]),
  ) as Record<string, Vehicle>;

  const active = sessions.find((session) => !session.ended_at) ?? null;
  const endedSession = ended
    ? (sessions.find((session) => session.id === ended) ?? null)
    : null;

  const items: HistoryItem[] = sessions.map((session) => {
    const vehicle = session.vehicle_id
      ? vehiclesById[session.vehicle_id]
      : undefined;
    const spot = [session.floor_level, session.zone, session.bay_code]
      .filter(Boolean)
      .join(", ");

    const meta = session.ended_at
      ? [
          formatDay(session.ended_at),
          formatDuration(session.started_at, session.ended_at),
        ]
          .filter(Boolean)
          .join(" • ")
      : formatDayAndTime(session.started_at);

    return {
      id: session.id,
      place: session.place_name,
      fee: session.fee_cents !== null ? formatMoney(session.fee_cents) : null,
      note: session.note,
      vehicleName: vehicle
        ? vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`
        : null,
      spot,
      photoUrl: session.photo_url,
      meta,
      isActive: !session.ended_at,
      vehicleKey: vehicle?.id ?? null,
    };
  });

  // What the month has actually cost, from fees the drivers recorded — never
  // a projection from tariffs we merely happen to know.
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonth = sessions.filter(
    (session) => new Date(session.started_at) >= monthStart,
  );
  const paid = thisMonth.filter((session) => session.fee_cents !== null);
  const monthSpend = paid.reduce(
    (total, session) => total + (session.fee_cents ?? 0),
    0,
  );
  const placeCounts = new Map<string, number>();
  for (const session of sessions) {
    const key = session.place_name.trim();
    if (!key) continue;
    placeCounts.set(key, (placeCounts.get(key) ?? 0) + 1);
  }
  const mostParked = [...placeCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  const vehicleFilters: VehicleFilter[] = vehicles
    .filter((vehicle) =>
      sessions.some((session) => session.vehicle_id === vehicle.id),
    )
    .slice(0, 4)
    .map((vehicle) => ({
      key: vehicle.id,
      label: vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`,
    }));

  return (
    <AppShell user={shellUser}>
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md">
          <div className="flex flex-col">
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              My Parking
            </h1>
            <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
              <span className="lg:hidden">
                Active session &amp; saved history
              </span>
              <span className="hidden lg:inline">
                Track your active parking session and revisit past spots.
              </span>
            </p>
          </div>

          <Link
            href="/parking/save"
            className="press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-berry px-4 font-sans text-label-lg text-white shadow-card hover:opacity-95 lg:min-h-12 lg:gap-gutter-sm lg:px-gutter-lg lg:py-3"
          >
            <Icon
              name="add-location"
              className="h-[18px] w-[18px] lg:h-5 lg:w-5"
              strokeWidth={2}
            />
            <span className="lg:hidden">Save Spot</span>
            <span className="hidden lg:inline">Save New Parking</span>
          </Link>
        </header>

        {sessions.length > 0 ? (
          <section
            aria-label="Your parking at a glance"
            className="grid grid-cols-2 gap-gutter-sm lg:grid-cols-4 lg:gap-gutter-md"
          >
            <div className="flex flex-col gap-0.5 rounded-xl bg-surface p-gutter-md shadow-card">
              <span className="font-sans text-label-sm text-ink-variant">
                Spent this month
              </span>
              <span className="font-display text-headline-md tabular-nums text-ink">
                {monthSpend > 0 ? formatMoney(monthSpend) : "—"}
              </span>
              <span className="font-sans text-label-sm text-ink-secondary">
                {paid.length > 0
                  ? `across ${paid.length} ${paid.length === 1 ? "session" : "sessions"}`
                  : "add what you paid when you save"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 rounded-xl bg-surface p-gutter-md shadow-card">
              <span className="font-sans text-label-sm text-ink-variant">
                Sessions this month
              </span>
              <span className="font-display text-headline-md tabular-nums text-ink">
                {thisMonth.length}
              </span>
              <span className="font-sans text-label-sm text-ink-secondary">
                {sessions.length} saved all time
              </span>
            </div>

            <div className="col-span-2 flex flex-col gap-0.5 rounded-xl bg-surface p-gutter-md shadow-card lg:col-span-2">
              <span className="font-sans text-label-sm text-ink-variant">
                Where you park most
              </span>
              <span className="truncate font-sans text-title-md text-ink">
                {mostParked ? mostParked[0] : "—"}
              </span>
              <span className="font-sans text-label-sm text-ink-secondary">
                {mostParked
                  ? `${mostParked[1]} ${mostParked[1] === 1 ? "visit" : "visits"} · ${payCountLabel(
                      paid.length,
                      monthSpend,
                    )}`
                  : "Save a spot to start the tally"}
              </span>
            </div>
          </section>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-error/30 bg-surface px-3 py-2 font-sans text-body-md text-error shadow-card"
          >
            {error === "undo"
              ? "We couldn't reopen that session — it may have been completed too long ago."
              : "Something went wrong. Please try again."}
          </p>
        ) : null}

        {endedSession ? <SessionEndedBanner session={endedSession} /> : null}

        {active ? (
          <ActiveParkingCard
            session={active}
            vehicle={
              active.vehicle_id
                ? (vehiclesById[active.vehicle_id] ?? null)
                : null
            }
          />
        ) : null}

        {sessions.length === 0 ? (
          <section
            aria-label="No parking sessions yet"
            className="flex flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg text-center shadow-card"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-helpful.png"
              alt=""
              width={1024}
              height={1024}
              className="h-20 w-20 rounded-lg bg-pale object-cover"
            />
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-headline-md text-ink">
                No parking sessions yet
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                Save your first parking spot and PARKY will keep this history
                tidy for you.
              </p>
            </div>
            <Link
              href="/parking/save"
              className="press inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
            >
              <Icon name="add-location" className="h-5 w-5" strokeWidth={2} />
              <span>Save My Parking</span>
            </Link>
          </section>
        ) : (
          <HistoryBoard items={items} vehicles={vehicleFilters} />
        )}
      </div>
    </AppShell>
  );
}

/** One honest sentence about whether this month's number is complete. */
function payCountLabel(paidSessions: number, spend: number) {
  if (paidSessions === 0) return "no fees recorded yet";
  if (spend === 0) return "free parking only";
  return "fees recorded by you";
}
