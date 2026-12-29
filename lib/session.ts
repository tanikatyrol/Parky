import { redirect } from "next/navigation";
import type { ShellUser } from "@/components/layout/AppShell";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type AppSession = { user: { id: string; email?: string }; shellUser: ShellUser };

/**
 * Resolves the signed-in user (and the display fields the app shell needs) for
 * app pages, redirecting to sign-in when the session is missing.
 */
export async function requireSession(nextPath = "/home"): Promise<AppSession> {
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
    user: { id: user.id, email: user.email },
    shellUser: {
      name: profile?.full_name?.trim() || email.split("@")[0] || "PARKY driver",
      email,
      avatarUrl: profile?.avatar_url ?? null,
    },
  };
}

/** Same as {@link requireSession} but returns only the shell display fields. */
export async function requireShellUser(nextPath = "/home"): Promise<ShellUser> {
  const { shellUser } = await requireSession(nextPath);
  return shellUser;
}
