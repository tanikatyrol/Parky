import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import {
  SavedPlacesView,
  type SavedPlace,
} from "@/components/places/SavedPlacesView";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Saved Locations",
  description: "The places you park often, saved for one-tap reuse.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SavedLocationsPage() {
  const { user, shellUser } = await requireSession("/account/saved");
  const supabase = await createClient();

  const { data } = await supabase
    .from("saved_locations")
    .select("id, label, address, latitude, longitude, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <AppShell user={shellUser}>
      <SavedPlacesView places={(data ?? []) as SavedPlace[]} />
    </AppShell>
  );
}
