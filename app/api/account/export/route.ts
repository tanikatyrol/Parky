import { NextResponse } from "next/server";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Downloads everything PARKY holds for the signed-in account, as JSON. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const supabase = await createClient();

  const [profile, vehicles, sessions, saved, favourites] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("vehicles").select("*").order("created_at"),
    supabase
      .from("parking_sessions")
      .select("*")
      .order("started_at", { ascending: false }),
    supabase.from("saved_locations").select("*").order("created_at"),
    supabase.from("favourite_locations").select("*").order("created_at"),
  ]);

  const payload = {
    exported_at: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email ?? null,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at,
      provider: user.app_metadata?.provider ?? "email",
    },
    profile: profile.data ?? null,
    vehicles: vehicles.data ?? [],
    parking_sessions: sessions.data ?? [],
    saved_locations: saved.data ?? [],
    favourite_locations: favourites.data ?? [],
  };

  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="parky-data-${stamp}.json"`,
      "cache-control": "no-store",
    },
  });
}
