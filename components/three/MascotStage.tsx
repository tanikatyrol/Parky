"use client";

import { useEffect, useRef, useState } from "react";
import {
  createMascot,
  type MascotModel,
  type MascotMood,
} from "./mascot-model";
import { addStudioLights, runStage } from "./stage";

type MascotStageProps = {
  mood?: MascotMood;
  /** Still image used when WebGL is unavailable. */
  fallbackSrc: string;
  className?: string;
  hint?: string;
  /** Fires when the mascot is tapped or first dragged — used for the heart pop. */
  onBoop?: () => void;
};

/**
 * Interactive 3D PARKY mascot: drag to spin, tap to make him hop.
 * The WebGL context is only created once the card scrolls into view, and the
 * flat PNG is used instead when WebGL is missing or disabled.
 */
export function MascotStage({
  mood = "hello",
  fallbackSrc,
  className,
  hint = "Drag to spin · tap to boop",
  onBoop,
}: MascotStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<MascotModel | null>(null);
  const moodRef = useRef<MascotMood>(mood);
  const [failed, setFailed] = useState(false);
  const boopRef = useRef(onBoop);

  useEffect(() => {
    boopRef.current = onBoop;
  }, [onBoop]);
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
    modelRef.current?.setMood(mood);
  }, [mood]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cleanup: (() => void) | null = null;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;

      const mascot = createMascot(moodRef.current);
      modelRef.current = mascot;

      cleanup = runStage(host, {
        fov: 33,
        position: [0, 0.35, 7],
        lookAt: [0, 0.2, 0],
        setup: (scene) => {
          addStudioLights(scene);
          scene.add(mascot.root);
        },
        onTap: () => {
          mascot.triggerJump();
          setInteracted(true);
          boopRef.current?.();
        },
        onFrame: (frame) => {
          mascot.root.rotation.y += frame.drag.x;
          mascot.update(frame);
          if (frame.dragging) setInteracted(true);
        },
      });

      if (!cleanup) {
        modelRef.current = null;
        setFailed(true);
      }
    };

    // Only build the scene once the card is actually on screen: the mobile and
    // desktop layouts both render this component.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(host);

    return () => {
      observer.disconnect();
      cleanup?.();
      cleanup = null;
      modelRef.current = null;
    };
  }, []);

  if (failed) {
    return (
      <div className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fallbackSrc}
          alt="PARKY mascot"
          width={1024}
          height={1024}
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="Interactive 3D PARKY mascot. Drag to spin him around, tap to make him hop."
      className={`relative overflow-hidden touch-pan-y ${className ?? ""}`}
      data-parky-3d="mascot"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-1 z-10 mx-auto w-fit rounded-full bg-surface/80 px-3 py-1 font-sans text-label-sm text-berry shadow-card backdrop-blur transition-opacity duration-300 ${
          interacted ? "opacity-0" : "opacity-100"
        }`}
      >
        {hint}
      </span>
    </div>
  );
}
