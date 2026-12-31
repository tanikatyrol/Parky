"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { toggleFavourite } from "@/lib/actions/places";

export function FavouriteHeartButton({
  locationId,
  name,
  initial,
}: {
  locationId: string;
  name: string;
  initial: boolean;
}) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const toggle = () => {
    const next = !on;
    setOn(next);
    setFailed(false);
    startTransition(async () => {
      const result = await toggleFavourite(locationId);
      if (!result.ok) {
        setOn(!next);
        setFailed(true);
        return;
      }
      setOn(result.favourited);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={on}
      aria-label={
        on ? `Remove ${name} from favourites` : `Add ${name} to favourites`
      }
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-[120ms] disabled:opacity-60 ${
        on
          ? "bg-pale text-berry hover:bg-pale-high"
          : failed
            ? "bg-error/10 text-error"
            : "bg-canvas text-ink-secondary hover:bg-pale hover:text-berry"
      }`}
    >
      <Icon
        name="heart"
        className="h-[18px] w-[18px]"
        strokeWidth={on ? 2.5 : 2}
      />
    </button>
  );
}
