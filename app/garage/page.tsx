import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import {
  VehicleCard,
  type VehicleStatus,
} from "@/components/garage/VehicleCard";
import { Icon } from "@/components/icons/Icon";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import type { ParkingSession, Vehicle } from "@/lib/types";

export const metadata: Metadata = {
  title: "My Garage",
  description: "All your favourite rides, in one place.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type SessionRow = Pick<
  ParkingSession,
  "id" | "vehicle_id" | "place_name" | "started_at" | "ended_at"
>;

export default async function GaragePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { shellUser } = await requireSession("/garage");
  const { error } = await searchParams;

  const supabase = await createClient();

  const [vehiclesResult, sessionsResult] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*")
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true }),
    supabase
      .from("parking_sessions")
      .select("id, vehicle_id, place_name, started_at, ended_at")
      .order("started_at", { ascending: false })
      .limit(60),
  ]);

  const vehicles = (vehiclesResult.data ?? []) as Vehicle[];
  const sessions = (sessionsResult.data ?? []) as SessionRow[];

  const statuses: Record<string, VehicleStatus> = {};
  for (const vehicle of vehicles) {
    const active = sessions.find(
      (session) => !session.ended_at && session.vehicle_id === vehicle.id,
    );
    const last = sessions.find(
      (session) => session.ended_at && session.vehicle_id === vehicle.id,
    );

    statuses[vehicle.id] = {
      activePlace: active?.place_name ?? null,
      lastParkedAt: last?.ended_at ?? null,
    };
  }

  return (
    <AppShell user={shellUser}>
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-start justify-between gap-gutter-md lg:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              My Garage
            </h1>
            <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
              All your favourite rides, in one place.
            </p>
          </div>

          <Link
            href="/garage/new"
            className="press inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-berry px-gutter-md py-2.5 font-sans text-label-lg text-white shadow-card hover:opacity-95 lg:gap-gutter-sm lg:px-gutter-lg lg:py-3"
          >
            <Icon
              name="plus"
              className="h-[18px] w-[18px] lg:h-5 lg:w-5"
              strokeWidth={2}
            />
            <span>Add Vehicle</span>
          </Link>
        </header>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-error/30 bg-surface px-3 py-2 font-sans text-body-md text-error shadow-card"
          >
            {error}
          </p>
        ) : null}

        <main className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
          {vehicles.length > 0 ? (
            <section
              aria-label="Registered vehicles"
              className="grid grid-cols-1 items-stretch gap-gutter-md lg:grid-cols-2 lg:gap-gutter-lg"
            >
              {vehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  status={
                    statuses[vehicle.id] ?? {
                      activePlace: null,
                      lastParkedAt: null,
                    }
                  }
                />
              ))}
            </section>
          ) : (
            <section
              aria-label="Your garage is empty"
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
                  Your garage is empty
                </h2>
                <p className="font-sans text-body-md text-ink-variant">
                  Add your first vehicle so PARKY knows which car is parked
                  where.
                </p>
              </div>
              <Link
                href="/garage/new"
                className="press inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
              >
                <Icon name="plus" className="h-5 w-5" strokeWidth={2} />
                <span>Add Vehicle</span>
              </Link>
            </section>
          )}

          <section
            aria-label="PARKY garage companion"
            className="flex flex-wrap items-center justify-between gap-gutter-md rounded-xl bg-pale p-gutter-md lg:gap-gutter-lg lg:p-gutter-lg"
          >
            <div className="flex min-w-0 items-center gap-gutter-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/mascot-helpful.png"
                alt=""
                width={1024}
                height={1024}
                className="h-16 w-16 shrink-0 rounded-lg bg-surface object-cover"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="font-sans text-title-md text-ink">
                  <span className="lg:hidden">
                    {vehicles.length > 0
                      ? "Got another ride?"
                      : "Start your garage"}
                  </span>
                  <span className="hidden lg:inline">
                    Keep every vehicle organized
                  </span>
                </h3>
                <p className="font-sans text-body-md text-ink-variant">
                  <span className="lg:hidden">
                    Add motorcycles, family cars, or rentals so PARKY remembers
                    them all.
                  </span>
                  <span className="hidden lg:inline">
                    Set your primary car as Default so PARKY pre-selects it
                    whenever you save a parking spot.
                  </span>
                </p>
              </div>
            </div>

            <Link
              href="/garage/new"
              className="hidden min-h-12 shrink-0 items-center justify-center rounded-lg bg-surface px-gutter-lg py-3 font-sans text-label-lg text-berry shadow-card transition-colors duration-[120ms] hover:bg-canvas lg:inline-flex"
            >
              Add Another Ride
            </Link>
          </section>
        </main>
      </div>
    </AppShell>
  );
}
