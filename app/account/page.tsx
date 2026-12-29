import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileView } from "@/components/profile/ProfileView";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your account, vehicles, and parking preferences.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const { user, shellUser } = await requireSession("/account");

  const supabase = await createClient();

  const [profileResult, vehicleCountResult, sessionCountResult] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("vehicles").select("id", { count: "exact", head: true }),
      supabase
        .from("parking_sessions")
        .select("id", { count: "exact", head: true }),
    ]);

  const profile = (profileResult.data ?? null) as Profile | null;
  const email = user.email ?? "";

  return (
    <AppShell user={shellUser}>
      <ProfileView
        fullName={
          profile?.full_name?.trim() || email.split("@")[0] || "PARKY driver"
        }
        email={email}
        avatarUrl={profile?.avatar_url ?? null}
        phone={profile?.phone ?? ""}
        homeCity={profile?.home_city ?? ""}
        vehicles={vehicleCountResult.count ?? 0}
        sessions={sessionCountResult.count ?? 0}
        notificationsEnabled={profile?.notifications_enabled ?? true}
      />
    </AppShell>
  );
}
