"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";

function fail(nextPath: string, message: string): never {
  redirect(`${nextPath}?error=${encodeURIComponent(message)}`);
}

/** Makes one vehicle the user's default, clearing the previous one first. */
export async function setDefaultVehicle(vehicleId: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/garage");

  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("vehicles")
    .update({ is_default: false })
    .eq("user_id", user.id)
    .eq("is_default", true);

  if (clearError) fail("/garage", "We couldn't update your default vehicle. Please try again.");

  const { error } = await supabase
    .from("vehicles")
    .update({ is_default: true })
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) fail("/garage", "We couldn't update your default vehicle. Please try again.");

  revalidatePath("/garage");
  revalidatePath("/home");
  redirect("/garage");
}

/** Deletes a vehicle. Parking sessions keep their history (vehicle_id is set null). */
export async function deleteVehicle(vehicleId: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/garage");

  const supabase = await createClient();

  const { error } = await supabase
    .from("vehicles")
    .delete()
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) fail("/garage", "We couldn't delete that vehicle. Please try again.");

  revalidatePath("/garage");
  revalidatePath("/home");
  redirect("/garage");
}
