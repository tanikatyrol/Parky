"use client";

import { useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { ParkingSession } from "@/lib/types";

function summary(session: ParkingSession) {
  const spot = [
    session.floor_level ? `Level ${session.floor_level}` : null,
    session.zone ? `${session.zone} Zone` : null,
    session.bay_code ? `Bay ${session.bay_code}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const lines = [`Parked at ${session.place_name}`];
  if (spot) lines.push(spot);
  if (session.note) lines.push(session.note);
  if (session.photo_url) lines.push(`Photo: ${session.photo_url}`);
  return lines.join("\n");
}

/** Sends the spot to whoever is meeting you — WhatsApp, Messages, anything. */
export function ShareSpotButton({ session }: { session: ParkingSession }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const text = summary(session);
    const canShare = typeof navigator.share === "function";

    if (canShare) {
      try {
        await navigator.share({ title: t("share.title"), text });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Older browsers: fall back to a prompt-free selection.
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-surface px-gutter-md py-2.5 font-sans text-label-lg text-ink shadow-card transition-colors hover:bg-pale"
    >
      <Icon
        name={copied ? "check-circle" : "upload"}
        className={`h-[18px] w-[18px] ${copied ? "text-success-strong" : ""}`}
      />
      <span>{copied ? t("share.copied") : t("share.button")}</span>
    </button>
  );
}
