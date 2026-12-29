import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { FindMyCarView } from "@/components/parking/FindMyCarView";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import type { ParkingSession, Vehicle } from "@/lib/types";

export const metadata: Metadata = {
  title: "Find My Car",
  description: "PARKY remembers exactly where you left it.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function FindMyCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { shellUser } = await requireSession(`/parking/${id}`);

  const supabase = await createClient();

  const { data: sessionData } = await supabase
    .from("parking_sessions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const session = (sessionData ?? null) as ParkingSession | null;
  if (!session) notFound();

  let vehicle: Vehicle | null = null;
  if (session.vehicle_id) {
    const { data: vehicleData } = await supabase
      .from("vehicles")
      .select("*")
      .eq("id", session.vehicle_id)
      .maybeSingle();
    vehicle = (vehicleData ?? null) as Vehicle | null;
  }

  return (
    <AppShell user={shellUser}>
      <FindMyCarView session={session} vehicle={vehicle} />
    </AppShell>
  );
}
