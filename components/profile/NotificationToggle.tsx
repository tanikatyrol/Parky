"use client";

import { useState, useTransition } from "react";
import { setNotificationsEnabled } from "@/lib/actions/profile";

export function NotificationToggle({ initial }: { initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    startTransition(async () => {
      const result = await setNotificationsEnabled(next);
      if (!result.ok) setEnabled(!next);
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label="Toggle parking notifications"
      disabled={pending}
      onClick={toggle}
      className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-[120ms] disabled:opacity-70 ${
        enabled ? "justify-end bg-berry" : "justify-start bg-pale-high"
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-surface shadow-card" />
    </button>
  );
}
