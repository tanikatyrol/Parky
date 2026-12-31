import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { PrivacyView } from "@/components/account/PrivacyView";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = {
  title: "Privacy & Security",
  description: "What PARKY stores, who can read it, and how to export it.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const HEAD = { count: "exact" as const, head: true };

export default async function PrivacyPage() {
  const { user, shellUser } = await requireSession("/account/privacy");
  const supabase = await createClient();

  const [
    profileResult,
    vehicleCount,
    sessionCount,
    savedCount,
    favouriteCount,
    authResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("vehicles").select("id", HEAD),
    supabase.from("parking_sessions").select("id", HEAD),
    supabase.from("saved_locations").select("id", HEAD),
    supabase.from("favourite_locations").select("location_id", HEAD),
    supabase.auth.getUser(),
  ]);

  const avatarUrl = (profileResult.data as Pick<Profile, "avatar_url"> | null)
    ?.avatar_url;

  return (
    <AppShell user={shellUser}>
      <PrivacyView
        email={user.email ?? ""}
        lastSignIn={authResult.data.user?.last_sign_in_at ?? null}
        counts={{
          vehicles: vehicleCount.count ?? 0,
          sessions: sessionCount.count ?? 0,
          savedPlaces: savedCount.count ?? 0,
          favourites: favouriteCount.count ?? 0,
        }}
        hasPhoto={Boolean(avatarUrl)}
      />
    </AppShell>
  );
}
