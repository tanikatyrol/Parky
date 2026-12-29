import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { GreetingHeader } from "@/components/home/GreetingHeader";
import { ActiveSessionCard } from "@/components/home/ActiveSessionCard";
import { QuickActions } from "@/components/home/QuickActions";
import { GaragePreview } from "@/components/home/GaragePreview";
import { RecentActivity } from "@/components/home/RecentActivity";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { firstNameOf } from "@/lib/format";
import type { ParkingSession, Profile, Vehicle } from "@/lib/types";

export const metadata: Metadata = {
  title: "Home",
  description: "Your parking at a glance — active sessions, your garage and recent activity.",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/sign-in?next=/home");
  }

  const supabase = await createClient();

  const [profileResult, vehiclesResult, sessionsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, phone, avatar_url, home_city")
      .eq("id", user.id)
      .maybeSingle(),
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

  const profile = (profileResult.data ?? null) as Profile | null;
  const vehicles = (vehiclesResult.data ?? []) as Vehicle[];
  const sessions = (sessionsResult.data ?? []) as ParkingSession[];

  const defaultVehicle =
    vehicles.find((vehicle) => vehicle.is_default) ?? vehicles[0] ?? null;
  const vehiclesById = Object.fromEntries(
    vehicles.map((vehicle) => [vehicle.id, vehicle]),
  ) as Record<string, Vehicle>;

  const activeSession = sessions.find((session) => !session.ended_at) ?? null;
  const recentSessions = sessions.filter((session) => session.ended_at).slice(0, 3);

  const fullName = profile?.full_name?.trim() || user.email?.split("@")[0] || "PARKY driver";
  const email = user.email ?? "";
  const firstName = firstNameOf(profile?.full_name, user.email);

  return (
    <AppShell user={{ name: fullName, email, avatarUrl: profile?.avatar_url ?? null }}>
      <div className="flex flex-col gap-gutter-lg">
        <GreetingHeader
          firstName={firstName}
          name={fullName}
          email={email}
          avatarUrl={profile?.avatar_url ?? null}
        />

        <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7">
            <ActiveSessionCard
              session={activeSession}
              vehicle={
                activeSession?.vehicle_id ? vehiclesById[activeSession.vehicle_id] ?? null : defaultVehicle
              }
            />
          </div>

          <QuickActions />
        </div>

        <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-start">
          <GaragePreview vehicle={defaultVehicle} />
          <RecentActivity sessions={recentSessions} vehiclesById={vehiclesById} />
        </div>
      </div>
    </AppShell>
  );
}
