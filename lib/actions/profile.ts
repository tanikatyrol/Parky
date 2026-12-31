"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type ProfileFormState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"full_name" | "phone" | "home_city", string>>;
};

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

/** Saves the editable parts of the profile: name, phone and home city. */
export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/account");

  const fullName = text(formData.get("full_name"));
  const phone = text(formData.get("phone"));
  const homeCity = text(formData.get("home_city"));

  const fieldErrors: ProfileFormState["fieldErrors"] = {};
  if (!fullName) fieldErrors.full_name = "PARKY needs a name to greet you.";
  if (phone && !/^[+0-9 ()-]{6,20}$/.test(phone)) {
    fieldErrors.phone = "That phone number doesn't look right.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: fullName,
      phone: phone || null,
      home_city: homeCity || null,
    },
    { onConflict: "id" },
  );

  if (error) {
    return { error: "We couldn't save your profile. Please try again." };
  }

  revalidatePath("/account");
  revalidatePath("/account/settings");
  revalidatePath("/home");
  return { ok: true };
}

/** Persists the Notifications switch from the Profile screen. */
export async function setNotificationsEnabled(
  enabled: boolean,
): Promise<{ ok: boolean }> {
  const user = await getSessionUser();
  if (!user) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ notifications_enabled: enabled })
    .eq("id", user.id);

  if (error) return { ok: false };

  revalidatePath("/account");
  return { ok: true };
}
