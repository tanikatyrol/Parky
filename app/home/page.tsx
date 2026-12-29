import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { GreetingHeader } from "@/components/home/GreetingHeader";
import { ActiveSessionCard } from "@/components/home/ActiveSessionCard";
import { QuickActions } from "@/components/home/QuickActions";
import { GaragePreview } from "@/components/home/GaragePreview";
import { RecentActivity } from "@/components/home/RecentActivity";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import { firstNameOf } from "@/lib/format";
import type { ParkingSession, Vehicle } from "@/lib/types";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Your parking at a glance — active sessions, your garage and recent activity.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { shellUser } = await requireSession("/home");

  const supabase = await createClient();

  const [vehiclesResult, sessionsResult] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*")
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true }),
    supabase
      .from("parking_sessions")
      .select("*")
      .order("started_at", { ascending: false })
      .limit(12),
  ]);

  const vehicles = (vehiclesResult.data ?? []) as Vehicle[];
  const sessions = (sessionsResult.data ?? []) as ParkingSession[];

  const defaultVehicle =
    vehicles.find((vehicle) => vehicle.is_default) ?? vehicles[0] ?? null;
  const vehiclesById = Object.fromEntries(
    vehicles.map((vehicle) => [vehicle.id, vehicle]),
  ) as Record<string, Vehicle>;

  const activeSession = sessions.find((session) => !session.ended_at) ?? null;
  const recentSessions = sessions
    .filter((session) => session.ended_at)
    .slice(0, 3);

  const firstName = firstNameOf(shellUser.name, shellUser.email);

  return (
    <AppShell user={shellUser}>
      <div className="flex flex-col gap-gutter-lg">
        <GreetingHeader
          firstName={firstName}
          name={shellUser.name}
          email={shellUser.email}
          avatarUrl={shellUser.avatarUrl}
        />

        <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7">
            <ActiveSessionCard
              session={activeSession}
              vehicle={
                activeSession?.vehicle_id
                  ? (vehiclesById[activeSession.vehicle_id] ?? null)
                  : defaultVehicle
              }
            />
          </div>

          <QuickActions />
        </div>

        <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-start">
          <GaragePreview vehicle={defaultVehicle} />
          <RecentActivity
            sessions={recentSessions}
            vehiclesById={vehiclesById}
          />
        </div>
      </div>
    </AppShell>
  );
}
