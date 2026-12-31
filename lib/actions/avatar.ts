"use server";

import { revalidatePath } from "next/cache";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type AvatarState = {
  ok?: boolean;
  error?: string;
  url?: string | null;
};

const MAX_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

function revalidateAvatars() {
  revalidatePath("/account");
  revalidatePath("/account/settings");
  revalidatePath("/home");
}

/**
 * Stores the photo in Supabase Storage under `<user id>/…` (the bucket policy
 * only allows writes to your own folder) and points `profiles.avatar_url` at it.
 */
export async function uploadAvatar(formData: FormData): Promise<AvatarState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Sign in again to add a photo." };

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a photo first." };
  }

  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return { error: "That file type won't work — use a PNG, JPG, WebP or GIF." };
  }
  if (file.size > MAX_BYTES) {
    return { error: "That photo is over 5 MB. Try a smaller one." };
  }

  const supabase = await createClient();
  const filename = `avatar-${Date.now()}.${extension}`;
  const path = `${user.id}/${filename}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, {
      cacheControl: "31536000",
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return { error: "The upload didn't go through. Please try again." };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(path);

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: user.id, avatar_url: publicUrl }, { onConflict: "id" });

  if (profileError) {
    return { error: "Photo uploaded, but we couldn't attach it to your profile." };
  }

  // Keep only the newest photo in the user's folder.
  const { data: existing } = await supabase.storage.from("avatars").list(user.id);
  const stale = (existing ?? [])
    .filter((object) => object.name !== filename)
    .map((object) => `${user.id}/${object.name}`);

  if (stale.length > 0) {
    await supabase.storage.from("avatars").remove(stale);
  }

  revalidateAvatars();
  return { ok: true, url: publicUrl };
}

/** Removes the photo from storage and clears `profiles.avatar_url`. */
export async function removeAvatar(): Promise<AvatarState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Sign in again." };

  const supabase = await createClient();

  const { data: existing } = await supabase.storage.from("avatars").list(user.id);
  if (existing && existing.length > 0) {
    await supabase.storage
      .from("avatars")
      .remove(existing.map((object) => `${user.id}/${object.name}`));
  }

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", user.id);

  if (error) return { error: "We couldn't remove the photo. Please try again." };

  revalidateAvatars();
  return { ok: true, url: null };
}
