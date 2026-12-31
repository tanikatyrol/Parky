"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { deleteSavedLocation } from "@/lib/actions/places";

export function DeletePlaceButton({
  id,
  label,
}: {
  id: string;
  label: string;
}) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const run = () => {
    if (!armed) {
      setArmed(true);
      setFailed(false);
      setTimeout(() => setArmed(false), 4000);
      return;
    }
    startTransition(async () => {
      const result = await deleteSavedLocation(id);
      if (!result.ok) {
        setFailed(true);
        return;
      }
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={run}
      disabled={pending}
      aria-label={armed ? `Confirm deleting ${label}` : `Delete ${label}`}
      className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 font-sans text-label-sm transition-colors duration-[120ms] disabled:opacity-60 ${
        armed
          ? "bg-error text-white hover:bg-error/90"
          : failed
            ? "bg-error/10 text-error"
            : "bg-canvas text-ink-variant hover:bg-error/10 hover:text-error"
      }`}
    >
      <Icon name="trash" className="h-4 w-4" strokeWidth={2} />
      {pending
        ? "Removing…"
        : armed
          ? "Tap again"
          : failed
            ? "Retry"
            : "Remove"}
    </button>
  );
}
