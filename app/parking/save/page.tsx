import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import {
  SaveParkingFlow,
  type LastSpot,
} from "@/components/parking/SaveParkingFlow";
import { fetchNearbyLots } from "@/lib/data/parking-locations";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import type { Vehicle } from "@/lib/types";

export const metadata: Metadata = {
  title: "Save My Parking",
  description: "Remember your exact parking spot in four quick steps.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SaveParkingPage({
  searchParams,
}: {
  searchParams: Promise<{ place?: string }>;
}) {
  const { place } = await searchParams;
  const { shellUser } = await requireSession("/parking/save");

  const supabase = await createClient();
  const [{ data }, historyResult] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*")
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true }),
    // Recent spots, so PARKY can offer "last time you parked here".
    supabase
      .from("parking_sessions")
      .select("place_name, floor_level, zone, bay_code, photo_url, started_at")
      .order("started_at", { ascending: false })
      .limit(30),
  ]);

  const seenPlaces = new Set<string>();
  const lastSpots: LastSpot[] = [];
  for (const row of historyResult.data ?? []) {
    const key = row.place_name.trim().toLowerCase();
    if (!key || seenPlaces.has(key)) continue;
    seenPlaces.add(key);
    lastSpots.push({
      place: row.place_name,
      floor: row.floor_level,
      zone: row.zone,
      bay: row.bay_code,
      photoUrl: row.photo_url,
    });
  }

  const vehicles = (data ?? []) as Vehicle[];
  // Known car parks, so the map can offer "you're at Mid Valley Megamall".
  const { lots } = await fetchNearbyLots();

  return (
    <AppShell user={shellUser} showNav={false}>
      <div className="mx-auto flex w-full max-w-4xl flex-col">
        <SaveParkingFlow
          vehicles={vehicles}
          initialPlace={place}
          nearby={lots}
          lastSpots={lastSpots}
        />
      </div>
    </AppShell>
  );
}
