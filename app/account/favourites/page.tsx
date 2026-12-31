import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { FavouritesView } from "@/components/favourites/FavouritesView";
import { fetchNearbyLots } from "@/lib/data/parking-locations";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Favourites",
  description: "Car parks you starred, ready for the next trip.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function FavouritesPage() {
  const { user, shellUser } = await requireSession("/account/favourites");
  const supabase = await createClient();

  const [{ lots }, favouritesResult] = await Promise.all([
    fetchNearbyLots(),
    supabase
      .from("favourite_locations")
      .select("location_id")
      .eq("user_id", user.id),
  ]);

  const favouriteIds = (favouritesResult.data ?? []).map(
    (row) => row.location_id as string,
  );

  return (
    <AppShell user={shellUser}>
      <FavouritesView lots={lots} favouriteIds={favouriteIds} />
    </AppShell>
  );
}
