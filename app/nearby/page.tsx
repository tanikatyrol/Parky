import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { NearbyParkingView } from "@/components/parking/NearbyParkingView";
import { NEARBY_LOTS } from "@/lib/data/nearby";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Find Nearby Parking",
  description: "Live bay availability around Mid Valley City.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NearbyParkingPage() {
  const { shellUser } = await requireSession("/nearby");

  return (
    <AppShell user={shellUser}>
      <NearbyParkingView lots={NEARBY_LOTS} />
    </AppShell>
  );
}
