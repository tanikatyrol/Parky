"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { buildCar } from "./car-model";
import { acquireContextBudget, releaseContextBudget } from "./context-budget";
import { addStudioLights, runStage } from "./stage";

type VehicleStageProps = {
  colour?: string | null;
  label?: string;
  className?: string;
  iconClassName?: string;
};

/**
 * Spinning 3D preview of a garage vehicle. Auto-rotates, drag to spin, tap to
 * hop. Falls back to the flat car icon when WebGL is unavailable or the page
 * already holds its share of WebGL contexts.
 */
export function VehicleStage({
  colour,
  label = "Your vehicle",
  className,
  iconClassName = "h-8 w-8 lg:h-10 lg:w-10",
}: VehicleStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<"pending" | "live" | "fallback">(
    "pending",
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cleanup: (() => void) | null = null;
    let granted = false;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;

      if (!acquireContextBudget()) {
        setState("fallback");
        return;
      }
      granted = true;

      const car = buildCar(colour);
      let idleFor = 0;
      let hop = -1;

      cleanup = runStage(host, {
        fov: 30,
        position: [4.2, 2.7, 5.4],
        lookAt: [0, 0.55, 0],
        setup: (scene) => {
          addStudioLights(scene, { key: 2.2 });
          scene.add(car.group);
        },
        onTap: () => {
          hop = 0;
        },
        onFrame: ({ dt, drag, reduced, dragging }) => {
          if (drag.x !== 0) idleFor = 0;
          else idleFor += dt;

          car.group.rotation.y += drag.x;
          if (!reduced && !dragging && idleFor > 1.2) {
            car.group.rotation.y += dt * 0.32;
          }

          if (hop >= 0) {
            hop += dt * 2.1;
            const progress = Math.min(hop, 1);
            car.group.position.y = Math.sin(progress * Math.PI) * 0.26;
            car.group.rotation.z = Math.sin(progress * Math.PI * 2) * 0.03;
            if (hop >= 1) {
              hop = -1;
              car.group.position.y = 0;
              car.group.rotation.z = 0;
            }
          }
        },
      });

      if (!cleanup) {
        releaseContextBudget();
        granted = false;
        setState("fallback");
        return;
      }

      setState("live");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(host);

    return () => {
      observer.disconnect();
      cleanup?.();
      cleanup = null;
      if (granted) releaseContextBudget();
    };
  }, [colour]);

  return (
    <div
      role="img"
      aria-label={`${label} — interactive 3D model. Drag to spin, tap to make it hop.`}
      className={`relative overflow-hidden bg-canvas ${className ?? ""}`}
      data-parky-3d="live"
    >
      <div ref={hostRef} className="absolute inset-0 touch-pan-y" />

      {state === "live" ? null : (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-berry"
        >
          <Icon name="car" className={iconClassName} />
        </span>
      )}
    </div>
  );
}
