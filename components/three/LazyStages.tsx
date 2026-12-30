"use client";

import dynamic from "next/dynamic";
import type { MascotMood } from "./mascot-model";

const MascotStage = dynamic(
  () => import("./MascotStage").then((module) => module.MascotStage),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <span className="h-10 w-10 animate-pulse rounded-full bg-pale-high" />
      </div>
    ),
  },
);

const VehicleStage = dynamic(
  () => import("./VehicleStage").then((module) => module.VehicleStage),
  { ssr: false },
);

/**
 * Client-only entry points so server components (auth screens, garage cards)
 * can drop in the 3D scenes without pulling three.js into the server render.
 */
export function LazyMascotStage({
  mood = "hello",
  fallbackSrc,
  className,
  hint,
}: {
  mood?: MascotMood;
  fallbackSrc: string;
  className?: string;
  hint?: string;
}) {
  return (
    <MascotStage
      mood={mood}
      fallbackSrc={fallbackSrc}
      className={className}
      hint={hint}
    />
  );
}

export function LazyVehicleStage({
  colour,
  label,
  className,
  iconClassName,
}: {
  colour?: string | null;
  label?: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <VehicleStage
      colour={colour}
      label={label}
      className={className}
      iconClassName={iconClassName}
    />
  );
}
