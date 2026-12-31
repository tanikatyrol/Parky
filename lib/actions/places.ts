"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type PlaceState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"label", string>>;
};

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function coord(value: FormDataEntryValue | null) {
  const raw = text(value);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Adds a place the driver wants to remember, with or without a pin. */
export async function saveLocation(
  _prev: PlaceState,
  formData: FormData,
): Promise<PlaceState> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/account/saved");

  const label = text(formData.get("label"));
  const address = text(formData.get("address"));
  const latitude = coord(formData.get("latitude"));
  const longitude = coord(formData.get("longitude"));

  if (!label) {
    return { fieldErrors: { label: "Give the place a name you'll recognise." } };
  }
  if (label.length > 80) {
    return { fieldErrors: { label: "Keep the name under 80 characters." } };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("saved_locations").insert({
    user_id: user.id,
    label,
    address: address || null,
    latitude: latitude !== null && longitude !== null ? latitude : null,
    longitude: latitude !== null && longitude !== null ? longitude : null,
  });

  if (error) {
    return { error: "We couldn't save that place. Please try again." };
  }

  revalidatePath("/account/saved");
  return { ok: true };
}

/** Removes one saved place. RLS keeps this to the signed-in driver's rows. */
export async function deleteSavedLocation(id: string): Promise<{ ok: boolean }> {
  const user = await getSessionUser();
  if (!user) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase
    .from("saved_locations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { ok: false };

  revalidatePath("/account/saved");
  return { ok: true };
}

/** Stars or un-stars a car park from PARKY's catalogue. */
export async function toggleFavourite(
  locationId: string,
): Promise<{ ok: boolean; favourited: boolean }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, favourited: false };

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("favourite_locations")
    .select("location_id")
    .eq("user_id", user.id)
    .eq("location_id", locationId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("favourite_locations")
      .delete()
      .eq("user_id", user.id)
      .eq("location_id", locationId);
    if (error) return { ok: false, favourited: true };
    revalidatePath("/account/favourites");
    return { ok: true, favourited: false };
  }

  const { error } = await supabase
    .from("favourite_locations")
    .insert({ user_id: user.id, location_id: locationId });

  if (error) return { ok: false, favourited: false };

  revalidatePath("/account/favourites");
  return { ok: true, favourited: true };
}
