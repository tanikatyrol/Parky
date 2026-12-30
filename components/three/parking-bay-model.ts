import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createBlobShadow, type StageFrame } from "./stage";

/**
 * A little isometric parking bay holding the visitor's car, with a PARKY pin
 * floating over it. Drag to spin the bay around, tap the car to boop it.
 */

export type ParkingBayModel = {
  root: THREE.Group;
  triggerHop: () => void;
  update: (frame: StageFrame) => void;
  dispose: () => void;
};

const PINK = 0xf45b91;
const BERRY = 0xb0245d;
const PALE = 0xffe4ef;
const INK = 0x2b2730;

const COLOUR_MAP: Record<string, number> = {
  black: 0x272430,
  putih: 0xf3eef2,
  white: 0xf3eef2,
  silver: 0xc9c4cc,
  grey: 0x8c8794,
  gray: 0x8c8794,
  blue: 0x3b6fd4,
  biru: 0x3b6fd4,
  red: 0xd1333f,
  merah: 0xd1333f,
  green: 0x36b87a,
  hijau: 0x36b87a,
  yellow: 0xf2c14e,
  kuning: 0xf2c14e,
  orange: 0xf08a3c,
  pink: PINK,
  maroon: 0x7b2233,
  "rose gold": 0xe8b4a0,
  bronze: 0xa9744f,
  brown: 0x7a5340,
};

export function colourToHex(colour: string | null | undefined): number {
  if (!colour) return PINK;

  const key = colour.trim().toLowerCase();
  if (COLOUR_MAP[key]) return COLOUR_MAP[key];

  const word = Object.keys(COLOUR_MAP).find((name) => key.includes(name));
  return word ? COLOUR_MAP[word] : PINK;
}

export function createParkingBay(carColour?: string | null): ParkingBayModel {
  const root = new THREE.Group();
  root.rotation.y = -0.42;

  const world = new THREE.Group();
  root.add(world);

  // ---- Slab & paint -----------------------------------------------------
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.34, 7.1),
    new THREE.MeshStandardMaterial({
      color: 0x3b3541,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );
  asphalt.position.y = -0.18;
  world.add(asphalt);

  const paint = new THREE.MeshStandardMaterial({
    color: 0xfff1f6,
    roughness: 0.55,
  });
  const lineGeometry = new THREE.BoxGeometry(0.09, 0.04, 5.5);

  for (const direction of [-1, 1]) {
    const line = new THREE.Mesh(lineGeometry, paint);
    line.position.set(2.25 * direction, 0.005, 0);
    world.add(line);
  }

  const backLine = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.04, 0.09),
    paint,
  );
  backLine.position.set(0, 0.005, -2.75);
  world.add(backLine);

  const wheelStop = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.16, 0.24),
    new THREE.MeshStandardMaterial({ color: PALE, roughness: 0.7 }),
  );
  wheelStop.position.set(0, 0.08, -2.35);
  world.add(wheelStop);

  // ---- Car --------------------------------------------------------------
  const car = new THREE.Group();
  world.add(car);

  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: colourToHex(carColour),
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.22,
  });

  const chassis = new THREE.Mesh(
    new RoundedBoxGeometry(1.85, 0.52, 4.05, 4, 0.18),
    paintMaterial,
  );
  chassis.position.y = 0.52;
  car.add(chassis);

  const cabin = new THREE.Mesh(
    new RoundedBoxGeometry(1.62, 0.56, 2.05, 4, 0.2),
    paintMaterial,
  );
  cabin.position.set(0, 0.92, -0.15);
  car.add(cabin);

  const glass = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 0.3, 1.62, 4, 0.12),
    new THREE.MeshStandardMaterial({
      color: 0x23222b,
      roughness: 0.14,
      metalness: 0.45,
    }),
  );
  glass.position.set(0, 1.0, -0.18);
  car.add(glass);

  const wheelGeometry = new THREE.CylinderGeometry(0.33, 0.33, 0.26, 24);
  const wheelMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e1c24,
    roughness: 0.85,
  });
  const hubMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8d2dc,
    roughness: 0.35,
    metalness: 0.5,
  });
  const hubGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.28, 20);

  for (const x of [-1, 1]) {
    for (const z of [-1.3, 1.32]) {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0.9 * x, 0.33, z);
      car.add(wheel);

      const hub = new THREE.Mesh(hubGeometry, hubMaterial);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(0.92 * x, 0.33, z);
      car.add(hub);
    }
  }

  const headlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff6f9,
    emissive: 0xffe4ef,
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });
  const tailMaterial = new THREE.MeshStandardMaterial({
    color: BERRY,
    emissive: PINK,
    emissiveIntensity: 0.7,
    roughness: 0.4,
  });

  for (const x of [-1, 1]) {
    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.15, 0.1),
      headlightMaterial,
    );
    headlight.position.set(0.56 * x, 0.62, 2.02);
    car.add(headlight);

    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.13, 0.1),
      tailMaterial,
    );
    tail.position.set(0.56 * x, 0.64, -2.02);
    car.add(tail);
  }

  const carShadow = createBlobShadow(1.7, 0.4);
  carShadow.position.set(0, 0.03, 0.05);
  world.add(carShadow);

  // ---- Floating pin & ground ring --------------------------------------
  const pin = new THREE.Group();
  pin.position.set(0, 2.55, 0);
  world.add(pin);

  const pinBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 32, 24),
    new THREE.MeshStandardMaterial({ color: BERRY, roughness: 0.3 }),
  );
  pin.add(pinBall);

  const pinTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.5, 32),
    new THREE.MeshStandardMaterial({ color: BERRY, roughness: 0.3 }),
  );
  pinTip.position.y = -0.35;
  pinTip.rotation.x = Math.PI;
  pin.add(pinTip);

  const pinDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 20, 16),
    new THREE.MeshBasicMaterial({ color: PALE }),
  );
  pinDot.position.z = 0.2;
  pin.add(pinDot);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.05, 12, 64),
    new THREE.MeshBasicMaterial({
      color: PINK,
      transparent: true,
      opacity: 0.55,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  world.add(ring);

  // ---- Animation --------------------------------------------------------
  let hop = -1;
  let yaw = -0.42;
  let pitch = 0;

  function update({ dt, t, pointer, drag, reduced }: StageFrame) {
    const speed = Math.min(1, dt * 7);

    yaw += drag.x;
    pitch = THREE.MathUtils.clamp(pitch + drag.y * 0.6, -0.08, 0.3);

    const hover = pointer.inside ? pointer.x * 0.22 : 0;
    root.rotation.y += (yaw + hover - root.rotation.y) * speed;
    root.rotation.x += (pitch - pointer.y * 0.05 - root.rotation.x) * speed;

    const hopProgress = hop >= 0 ? Math.min(hop, 1) : 1;
    const bounce = hop >= 0 ? Math.sin(hopProgress * Math.PI) * 0.32 : 0;

    if (hop >= 0) {
      hop += dt * 1.9;
      if (hop >= 1) hop = -1;
    }

    car.position.y = bounce;
    car.rotation.z = hop >= 0 ? Math.sin(hopProgress * Math.PI * 2) * 0.03 : 0;

    const idle = reduced ? 0 : t;
    pin.position.y = 2.55 + Math.sin(idle * 1.9) * 0.12 + bounce * 0.5;
    pin.rotation.y = idle * 0.8;

    const pulse = reduced ? 0.5 : (Math.sin(idle * 1.5) + 1) / 2;
    const scale = 1 + pulse * 0.14;
    ring.scale.set(scale, scale, 1);
    const ringMaterial = ring.material as THREE.MeshBasicMaterial;
    ringMaterial.opacity = 0.5 - pulse * 0.28;
  }

  return {
    root,
    triggerHop: () => {
      hop = 0;
    },
    update,
    dispose: () => {
      paintMaterial.dispose();
      wheelGeometry.dispose();
      wheelMaterial.dispose();
      hubGeometry.dispose();
      hubMaterial.dispose();
      headlightMaterial.dispose();
      tailMaterial.dispose();
      lineGeometry.dispose();
      paint.dispose();
      (ring.material as THREE.Material).dispose();
    },
  };
}

export const PARKY_BAY_CAMERA = {
  position: [4.9, 4.4, 6.4] as [number, number, number],
  lookAt: [0, 0.9, 0] as [number, number, number],
  fov: 30,
};

export const INK_COLOR = INK;
