"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { clearParkingHistory } from "@/lib/actions/settings";

/**
 * Destructive but recoverable-by-confirmation: the first tap arms the button,
 * the second one within five seconds actually deletes.
 */
export function ClearHistoryButton({ sessions }: { sessions: number }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(timer);
  }, [armed]);

  const run = () => {
    if (!armed) {
      setArmed(true);
      setMessage(null);
      setFailed(false);
      return;
    }
    setArmed(false);
    startTransition(async () => {
      const result = await clearParkingHistory();
      if (!result.ok) {
        setFailed(true);
        return;
      }
      setMessage(
        result.deleted > 0
          ? `Deleted ${result.deleted} saved ${
              result.deleted === 1 ? "spot" : "spots"
            }.`
          : "There was nothing left to delete.",
      );
      router.refresh();
    });
  };

  const empty = sessions === 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
      <div className="min-w-0">
        <p className="font-sans text-body-md text-ink">
          {empty
            ? "No saved parking to clear."
            : `${sessions} saved ${sessions === 1 ? "spot" : "spots"} in your history.`}
        </p>
        {message ? (
          <p
            role="status"
            className="font-sans text-label-sm text-success-strong"
          >
            {message}
          </p>
        ) : failed ? (
          <p role="alert" className="font-sans text-label-sm text-error">
            Something went wrong. Nothing was deleted.
          </p>
        ) : (
          <p className="font-sans text-label-sm text-ink-secondary">
            Vehicles and your account stay untouched.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={run}
        disabled={empty || pending}
        aria-live="polite"
        className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-gutter-md font-sans text-label-sm transition-colors duration-[120ms] disabled:opacity-50 ${
          armed
            ? "bg-error text-white hover:bg-error/90"
            : "border border-error/30 bg-surface text-error hover:bg-error/10"
        }`}
      >
        <Icon name="trash" className="h-4 w-4" strokeWidth={2} />
        {pending
          ? "Clearing…"
          : armed
            ? "Tap again to confirm"
            : "Clear history"}
      </button>
    </div>
  );
}
