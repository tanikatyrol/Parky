import { redirect } from "next/navigation";
import type { ShellUser } from "@/components/layout/AppShell";
import { createClient, getSessionUser } from "@/lib/supabase/server";

/**
 * Resolves the signed-in user for app pages, redirecting to sign-in when the
 * session is missing. Returns the display fields the app shell needs.
 */
export async function requireShellUser(nextPath = "/home"): Promise<ShellUser> {
  const user = await getSessionUser();

  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const profile = (data ?? null) as { full_name: string | null; avatar_url: string | null } | null;
  const email = user.email ?? "";

  return {
    name: profile?.full_name?.trim() || email.split("@")[0] || "PARKY driver",
    email,
    avatarUrl: profile?.avatar_url ?? null,
  };
}
