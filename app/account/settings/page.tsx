import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import {
  AccountSettingsView,
  type AccountSettingsProps,
} from "@/components/settings/AccountSettingsView";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = {
  title: "Account Settings",
  description: "Manage your PARKY profile, sign-in and parking preferences.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type VehicleRow = {
  id: string;
  nickname: string | null;
  make: string;
  model: string;
  plate: string;
  is_default: boolean;
};

export default async function AccountSettingsPage() {
  const { user, shellUser } = await requireSession("/account/settings");

  const supabase = await createClient();

  const [profileResult, vehiclesResult, sessionCountResult, authResult] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("vehicles")
        .select("id, nickname, make, model, plate, is_default")
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: true }),
      supabase
        .from("parking_sessions")
        .select("id", { count: "exact", head: true }),
      supabase.auth.getUser(),
    ]);

  const profile = (profileResult.data ?? null) as Profile | null;
  const vehicles = (vehiclesResult.data ?? []) as VehicleRow[];
  const authUser = authResult.data.user;
  const email = user.email ?? "";
  const defaultCar = vehicles.find((vehicle) => vehicle.is_default) ?? null;

  const props: AccountSettingsProps = {
    fullName:
      profile?.full_name?.trim() || email.split("@")[0] || "PARKY driver",
    email,
    avatarUrl: profile?.avatar_url ?? null,
    phone: profile?.phone ?? "",
    homeCity: profile?.home_city ?? "",
    memberSince: profile?.created_at ?? null,
    provider: String(
      (authUser?.app_metadata?.provider as string | undefined) ??
        (authUser?.identities?.[0]?.provider as string | undefined) ??
        "email",
    ),
    lastSignIn: authUser?.last_sign_in_at ?? null,
    cars: vehicles.map((vehicle) => ({
      id: vehicle.id,
      label: vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`,
      plate: vehicle.plate,
    })),
    defaultCarId: defaultCar?.id ?? vehicles[0]?.id ?? null,
    sessions: sessionCountResult.count ?? 0,
    notificationsEnabled: profile?.notifications_enabled ?? true,
  };

  return (
    <AppShell user={shellUser}>
      <AccountSettingsView {...props} />
    </AppShell>
  );
}
