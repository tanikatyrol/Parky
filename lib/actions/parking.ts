"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type ParkingFormState = {
  error?: string;
  fieldErrors?: Partial<
    Record<"vehicle_id" | "place_name" | "photo" | "fee", string>
  >;
};

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function coordinate(value: string) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Saves the parking spot captured by the Save My Parking flow.
 * Any session still open is closed first — you can only be parked once.
 */
export async function saveParkingSpot(
  _prevState: ParkingFormState,
  formData: FormData,
): Promise<ParkingFormState> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/parking/save");

  const vehicleId = text(formData.get("vehicle_id"));
  const placeName = text(formData.get("place_name"));
  const floor = text(formData.get("floor_level"));
  const zone = text(formData.get("zone"));
  const bay = text(formData.get("bay_code"));
  const note = text(formData.get("note"));
  const latitude = coordinate(text(formData.get("latitude")));
  const longitude = coordinate(text(formData.get("longitude")));
  const feeInput = text(formData.get("fee"));

  const fieldErrors: ParkingFormState["fieldErrors"] = {};
  if (!vehicleId) fieldErrors.vehicle_id = "Choose the car you parked.";
  if (!placeName) fieldErrors.place_name = "Tell PARKY where you parked.";

  // Ringgit in, cents stored — and never a silent zero.
  let feeCents: number | null = null;
  if (feeInput) {
    const amount = Number(feeInput.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(amount) || amount < 0 || amount > 1000) {
      fieldErrors.fee = "Enter the amount in ringgit, like 3.50";
    } else {
      feeCents = Math.round(amount * 100);
    }
  }

  const photo = formData.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;

  if (hasPhoto) {
    if (!PHOTO_TYPES.includes(photo.type)) {
      fieldErrors.photo = "Please choose a JPG, PNG, WebP or AVIF image.";
    } else if (photo.size > MAX_PHOTO_BYTES) {
      fieldErrors.photo = "That photo is over 5 MB — try a smaller one.";
    }
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const supabase = await createClient();

  // Make sure the vehicle belongs to this user before linking a session to it.
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id")
    .eq("id", vehicleId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!vehicle) {
    return {
      fieldErrors: { vehicle_id: "That vehicle is no longer in your garage." },
    };
  }

  let photoUrl: string | null = null;

  if (hasPhoto) {
    const extension = (photo.name.split(".").pop() ?? "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const path = `${user.id}/parking/${crypto.randomUUID()}.${extension || "jpg"}`;
    const { error: uploadError } = await supabase.storage
      .from("parky")
      .upload(path, photo, { contentType: photo.type, upsert: false });

    if (uploadError) {
      return {
        error:
          "We couldn't upload that photo. You can save the spot without one.",
      };
    }

    photoUrl = supabase.storage.from("parky").getPublicUrl(path).data.publicUrl;
  }

  // Close whatever was still open so the one-active-session rule holds.
  const { error: closeError } = await supabase
    .from("parking_sessions")
    .update({ ended_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("ended_at", null);

  if (closeError) {
    return {
      error:
        "We couldn't wrap up your previous parking session. Please try again.",
    };
  }

  const { error } = await supabase.from("parking_sessions").insert({
    user_id: user.id,
    vehicle_id: vehicleId,
    place_name: placeName,
    floor_level: floor || null,
    zone: zone || null,
    bay_code: bay || null,
    note: note || null,
    latitude,
    longitude,
    photo_url: photoUrl,
    fee_cents: feeCents,
    started_at: new Date().toISOString(),
  });

  if (error) {
    return { error: "We couldn't save your parking spot. Please try again." };
  }

  revalidatePath("/home");
  revalidatePath("/garage");
  revalidatePath("/history");
  redirect("/home");
}

/**
 * Marks a parking session as finished once the driver is back at the car.
 * `destination` decides where the driver lands afterwards.
 */
export async function endParkingSession(
  sessionId: string,
  destination: "home" | "history" = "home",
): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/home");

  const supabase = await createClient();
  const { error } = await supabase
    .from("parking_sessions")
    .update({ ended_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .is("ended_at", null);

  if (error) redirect(`/parking/${sessionId}?error=finish`);

  revalidatePath("/home");
  revalidatePath("/history");
  revalidatePath("/garage");

  redirect(destination === "history" ? `/history?ended=${sessionId}` : "/home");
}

/** Re-opens a session that was ended by mistake in the last ten minutes. */
export async function undoEndParkingSession(sessionId: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/history");

  const supabase = await createClient();
  const cutoff = new Date(Date.now() - 10 * 60_000).toISOString();

  const { error } = await supabase
    .from("parking_sessions")
    .update({ ended_at: null })
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .gte("ended_at", cutoff);

  if (error) redirect("/history?error=undo");

  revalidatePath("/home");
  revalidatePath("/history");
  revalidatePath("/garage");
  redirect("/history");
}
