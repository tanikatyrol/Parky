"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getTranslator } from "@/lib/i18n/server";

function fail(nextPath: string, message: string): never {
  redirect(`${nextPath}?error=${encodeURIComponent(message)}`);
}

/** Makes one vehicle the user's default, clearing the previous one first. */
export async function setDefaultVehicle(vehicleId: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/garage");

  const { t } = await getTranslator();
  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("vehicles")
    .update({ is_default: false })
    .eq("user_id", user.id)
    .eq("is_default", true);

  if (clearError) fail("/garage", t("garage.error.default"));

  const { error } = await supabase
    .from("vehicles")
    .update({ is_default: true })
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) fail("/garage", t("garage.error.default"));

  revalidatePath("/garage");
  revalidatePath("/home");
  redirect("/garage");
}

/** Deletes a vehicle. Parking sessions keep their history (vehicle_id is set null). */
export async function deleteVehicle(vehicleId: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/garage");

  const { t } = await getTranslator();
  const supabase = await createClient();

  const { error } = await supabase
    .from("vehicles")
    .delete()
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) fail("/garage", t("garage.error.delete"));

  revalidatePath("/garage");
  revalidatePath("/home");
  redirect("/garage");
}

export type VehicleFormState = {
  error?: string;
  fieldErrors?: Partial<
    Record<"make" | "model" | "plate" | "vehicle_type" | "photo", string>
  >;
};

const VEHICLE_TYPES = [
  "car",
  "suv",
  "motorcycle",
  "van",
  "ev",
  "other",
] as const;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

/** Creates a vehicle for the signed-in user and returns to My Garage. */
export async function createVehicle(
  _prevState: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/garage/new");

  const { t } = await getTranslator();

  const nickname = text(formData.get("nickname"));
  const make = text(formData.get("make"));
  const model = text(formData.get("model"));
  const plate = text(formData.get("plate")).toUpperCase();
  const colour = text(formData.get("colour"));
  const requestedType = text(formData.get("vehicle_type")) || "car";
  const vehicleType = (VEHICLE_TYPES as readonly string[]).includes(
    requestedType,
  )
    ? requestedType
    : "car";

  const fieldErrors: VehicleFormState["fieldErrors"] = {};
  if (!make) fieldErrors.make = t("garage.error.make");
  if (!model) fieldErrors.model = t("garage.error.model");
  if (!plate) fieldErrors.plate = t("garage.error.plate");

  const photo = formData.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;

  if (hasPhoto) {
    if (!PHOTO_TYPES.includes(photo.type)) {
      fieldErrors.photo = t("garage.error.photoType");
    } else if (photo.size > MAX_PHOTO_BYTES) {
      fieldErrors.photo = t("garage.error.photoSize");
    }
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const supabase = await createClient();
  let photoUrl: string | null = null;

  if (hasPhoto) {
    const extension = (photo.name.split(".").pop() ?? "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const path = `${user.id}/vehicles/${crypto.randomUUID()}.${extension || "jpg"}`;
    const { error: uploadError } = await supabase.storage
      .from("parky")
      .upload(path, photo, { contentType: photo.type, upsert: false });

    if (uploadError) {
      return { error: t("garage.error.photoUpload") };
    }

    photoUrl = supabase.storage.from("parky").getPublicUrl(path).data.publicUrl;
  }

  const { count } = await supabase
    .from("vehicles")
    .select("id", { count: "exact", head: true });

  const { error } = await supabase.from("vehicles").insert({
    user_id: user.id,
    nickname: nickname || null,
    make,
    model,
    plate,
    colour: colour || null,
    vehicle_type: vehicleType,
    photo_url: photoUrl,
    is_default: (count ?? 0) === 0,
  });

  if (error) {
    return { error: t("garage.error.save") };
  }

  revalidatePath("/garage");
  revalidatePath("/home");
  redirect("/garage");
}

/** Updates an existing vehicle, keeping the current photo unless a new one is chosen. */
export async function updateVehicle(
  vehicleId: string,
  _prevState: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const user = await getSessionUser();
  if (!user) redirect(`/sign-in?next=/garage/${vehicleId}/edit`);

  const { t } = await getTranslator();
  const supabase = await createClient();

  const { data: existingData } = await supabase
    .from("vehicles")
    .select("id, colour, photo_url")
    .eq("id", vehicleId)
    .eq("user_id", user.id)
    .maybeSingle();

  const existing = (existingData ?? null) as {
    id: string;
    colour: string | null;
    photo_url: string | null;
  } | null;

  if (!existing) {
    return { error: t("garage.error.notFound") };
  }

  const nickname = text(formData.get("nickname"));
  const make = text(formData.get("make"));
  const model = text(formData.get("model"));
  const plate = text(formData.get("plate")).toUpperCase();
  const submittedColour = text(formData.get("colour"));
  const requestedType = text(formData.get("vehicle_type")) || "car";
  const vehicleType = (VEHICLE_TYPES as readonly string[]).includes(
    requestedType,
  )
    ? requestedType
    : "car";

  const fieldErrors: VehicleFormState["fieldErrors"] = {};
  if (!make) fieldErrors.make = t("garage.error.make");
  if (!model) fieldErrors.model = t("garage.error.model");
  if (!plate) fieldErrors.plate = t("garage.error.plate");

  const photo = formData.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;

  if (hasPhoto) {
    if (!PHOTO_TYPES.includes(photo.type)) {
      fieldErrors.photo = t("garage.error.photoType");
    } else if (photo.size > MAX_PHOTO_BYTES) {
      fieldErrors.photo = t("garage.error.photoSize");
    }
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let photoUrl: string | null = existing.photo_url;

  if (hasPhoto) {
    const extension = (photo.name.split(".").pop() ?? "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const path = `${user.id}/vehicles/${crypto.randomUUID()}.${extension || "jpg"}`;
    const { error: uploadError } = await supabase.storage
      .from("parky")
      .upload(path, photo, { contentType: photo.type, upsert: false });

    if (uploadError) {
      return { error: t("garage.error.photoUploadEdit") };
    }

    photoUrl = supabase.storage.from("parky").getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase
    .from("vehicles")
    .update({
      nickname: nickname || null,
      make,
      model,
      plate,
      colour: submittedColour || existing.colour,
      vehicle_type: vehicleType,
      photo_url: photoUrl,
    })
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) {
    return { error: t("garage.error.update") };
  }

  revalidatePath("/garage");
  revalidatePath(`/garage/${vehicleId}`);
  revalidatePath("/home");
  redirect(`/garage/${vehicleId}`);
}
