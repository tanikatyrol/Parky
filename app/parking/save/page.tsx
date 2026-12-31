import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { SaveParkingFlow } from "@/components/parking/SaveParkingFlow";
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
  const { data } = await supabase
    .from("vehicles")
    .select("*")
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true });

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
        />
      </div>
    </AppShell>
  );
}
