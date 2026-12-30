"use client";

import { useEffect, useRef, useState } from "react";
import {
  colourToHex,
  createParkingBay,
  PARKY_BAY_CAMERA,
} from "./parking-bay-model";
import { addStudioLights, runStage } from "./stage";

type ParkingBayStageProps = {
  /** Vehicle colour recorded in My Garage, e.g. "White". */
  carColour?: string | null;
  /** Chips drawn over the canvas, e.g. "Bay B12 • Level 3". */
  chips?: string[];
  className?: string;
};

/**
 * Interactive 3D parking bay: drag to orbit, tap the car to give it a boop.
 * Falls back to a flat placeholder card when WebGL is unavailable.
 */
export function ParkingBayStage({
  carColour,
  chips = [],
  className,
}: ParkingBayStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const bay = createParkingBay(carColour);
    const accent = `#${colourToHex(carColour).toString(16).padStart(6, "0")}`;
    host.style.setProperty("--parky-car", accent);

    const cleanup = runStage(host, {
      fov: PARKY_BAY_CAMERA.fov,
      position: PARKY_BAY_CAMERA.position,
      lookAt: PARKY_BAY_CAMERA.lookAt,
      setup: (scene) => {
        addStudioLights(scene, { key: 2.3 });
        scene.add(bay.root);
      },
      onTap: () => {
        bay.triggerHop();
        setInteracted(true);
      },
      onFrame: (frame) => {
        bay.update(frame);
        if (frame.dragging) setInteracted(true);
      },
    });

    if (!cleanup) {
      setFailed(true);
      return;
    }

    return cleanup;
  }, [carColour]);

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-line bg-canvas ${className ?? ""}`}
      aria-label="Interactive 3D view of your parking bay"
      role="img"
      data-parky-3d="parking-bay"
    >
      <div ref={hostRef} className="absolute inset-0 touch-pan-y" />

      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-canvas">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-berry text-white shadow-ambient">
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <path
                d="M5 17.5 6.6 9.4A2 2 0 0 1 8.6 7.8h6.8a2 2 0 0 1 2 1.6l1.6 8.1M4 17.5h16M7.5 17.5v1.9M16.5 17.5v1.9"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </span>
          <span className="rounded-full bg-surface px-3 py-1 font-sans text-label-sm text-ink shadow-card">
            {chips[0] ?? "Saved spot"}
          </span>
        </div>
      ) : null}

      {chips.length > 0 ? (
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full bg-surface/90 px-2.5 py-1 font-sans text-label-sm tabular-nums text-ink shadow-card backdrop-blur"
            >
              {chip}
            </span>
          ))}
        </div>
      ) : null}

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-2 mx-auto w-fit rounded-full bg-surface/85 px-3 py-1 font-sans text-label-sm text-berry shadow-card backdrop-blur transition-opacity duration-300 ${
          interacted ? "opacity-0" : "opacity-100"
        }`}
      >
        Drag to orbit · tap the car
      </span>
    </div>
  );
}
