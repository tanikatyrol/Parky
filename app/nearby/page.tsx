import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { NearbyParkingView } from "@/components/parking/NearbyParkingView";
import { fetchNearbyLots } from "@/lib/data/parking-locations";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Find Nearby Parking",
  description: "Real car parks nearby, ranked by walking distance.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NearbyParkingPage() {
  const { shellUser } = await requireSession("/nearby");
  // Real car parks from parking_locations, joined with live PARKY activity.
  const feed = await fetchNearbyLots();

  return (
    <AppShell user={shellUser}>
      <NearbyParkingView feed={feed} />
    </AppShell>
  );
}
