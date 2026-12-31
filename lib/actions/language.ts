"use server";

import { createClient } from "@/lib/supabase/server";
import { isLanguage, type Language } from "@/lib/i18n/strings";

/**
 * Saves the driver's language on their profile so the next device they sign in
 * on picks it up. Silent no-op for guests and signed-out visitors — the cookie
 * still carries their choice for this browser.
 */
export async function saveLanguage(
  language: Language,
): Promise<{ ok: boolean }> {
  if (!isLanguage(language)) return { ok: false };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase
    .from("profiles")
    .update({ language })
    .eq("id", user.id);

  return { ok: !error };
}
