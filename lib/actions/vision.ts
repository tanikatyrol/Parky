"use server";

import { getSessionUser } from "@/lib/supabase/server";
import { parseBayText } from "@/lib/vision/parse-bay";
import { readBayText } from "@/lib/vision/read-bay";

export type BayScan = {
  /** "found" — fields extracted; "empty" — read it, nothing usable; "failed" — OCR itself failed. */
  status: "found" | "empty" | "failed";
  floor?: string;
  zone?: string;
  bay?: string;
  /** Everything OCR saw, shown when no field matched. */
  text?: string;
  confidence?: number;
  reason?: "timeout" | "unavailable" | "no-photo" | "signed-out";
};

const MAX_BYTES = 6 * 1024 * 1024;

/**
 * Reads a bay photo and returns whatever parking fields it can find.
 * The photo itself is *not* stored here — it travels with the spot on submit,
 * so a failed scan never costs the driver their picture.
 */
export async function scanBayPhoto(formData: FormData): Promise<BayScan> {
  const user = await getSessionUser();
  if (!user) return { status: "failed", reason: "signed-out" };

  const photo = formData.get("photo");
  if (!(photo instanceof File) || photo.size === 0) {
    return { status: "failed", reason: "no-photo" };
  }
  if (!photo.type.startsWith("image/") || photo.size > MAX_BYTES) {
    return { status: "failed", reason: "no-photo" };
  }

  const buffer = Buffer.from(await photo.arrayBuffer());
  const scan = await readBayText(buffer);

  if (!scan.ok) return { status: "failed", reason: scan.reason };

  const read = parseBayText(scan.text);
  const found = Boolean(read.floor || read.zone || read.bay);

  return {
    status: found ? "found" : "empty",
    floor: read.floor,
    zone: read.zone,
    bay: read.bay,
    text: scan.text.replace(/\s+/g, " ").trim().slice(0, 200),
    confidence: Math.round(scan.confidence ?? 0),
  };
}
