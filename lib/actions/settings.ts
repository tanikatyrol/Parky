"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type SettingsState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Partial<
    Record<"email" | "current" | "password" | "confirm", string>
  >;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

function mapAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Wait a moment, then try again.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "That address already belongs to another PARKY account.";
  if (m.includes("unable to validate email"))
    return "Supabase is rejecting that email domain. Try a different address.";
  if (m.includes("new password should be different"))
    return "That's already your password. Pick a new one.";
  if (m.includes("same as the old"))
    return "That's already your password. Pick a new one.";
  if (m.includes("password should be at least"))
    return "Please use a password with at least 8 characters.";
  return message;
}

/**
 * Starts an email change. Supabase sends a confirmation link to the new
 * address; the account keeps the old address until the link is opened.
 */
export async function changeEmail(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/account/settings");

  const email = field(formData, "email").toLowerCase();
  const current = (user.email ?? "").toLowerCase();

  if (!email) return { fieldErrors: { email: "Enter the new email address." } };
  if (!EMAIL_RE.test(email))
    return { fieldErrors: { email: "That address looks incomplete." } };
  if (email === current)
    return {
      fieldErrors: { email: "That's already the email on this account." },
    };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser(
    { email },
    { emailRedirectTo: `${siteUrl()}/auth/callback?next=/account/settings` },
  );

  if (error) return { error: mapAuthError(error.message) };

  return {
    ok: true,
    message: `Confirmation sent to ${email}. Open the link there to finish — if your current inbox gets one too, confirm that as well. Until then, ${user.email} stays on the account.`,
  };
}

/**
 * Changes the password. The current password is re-checked first, so a borrowed
 * session alone cannot lock the real owner out.
 */
export async function changePassword(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/account/settings");

  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const fieldErrors: SettingsState["fieldErrors"] = {};
  if (!current) fieldErrors.current = "Enter your current password.";
  if (password.length < 8)
    fieldErrors.password = "Passwords need at least 8 characters.";
  else if (password === current)
    fieldErrors.password = "Pick something different from your current one.";
  if (password !== confirm) fieldErrors.confirm = "These two don't match.";

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  if (!user.email)
    return {
      error: "This account has no email on file, so we can't verify you.",
    };

  const supabase = await createClient();

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: current,
  });
  if (verifyError)
    return { fieldErrors: { current: "That's not your current password." } };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: mapAuthError(error.message) };

  return {
    ok: true,
    message: "Password changed. You'll need it the next time you sign in.",
  };
}

/** Makes one vehicle the default from the settings screen. */
export async function setDefaultCar(
  vehicleId: string,
): Promise<{ ok: boolean }> {
  const user = await getSessionUser();
  if (!user) return { ok: false };

  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("vehicles")
    .update({ is_default: false })
    .eq("user_id", user.id)
    .eq("is_default", true);

  if (clearError) return { ok: false };

  const { error } = await supabase
    .from("vehicles")
    .update({ is_default: true })
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) return { ok: false };

  revalidatePath("/garage");
  revalidatePath("/home");
  revalidatePath("/account/settings");
  return { ok: true };
}

/** Deletes every saved parking session for this account, and nothing else. */
export async function clearParkingHistory(): Promise<{
  ok: boolean;
  deleted: number;
}> {
  const user = await getSessionUser();
  if (!user) return { ok: false, deleted: 0 };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("parking_sessions")
    .delete()
    .eq("user_id", user.id)
    .select("id");

  if (error) return { ok: false, deleted: 0 };

  revalidatePath("/history");
  revalidatePath("/home");
  revalidatePath("/account");
  revalidatePath("/account/settings");

  return { ok: true, deleted: data?.length ?? 0 };
}
