import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createBlobShadow } from "./stage";

/**
 * The PARKY car: a chunky rounded hatchback built from primitives, painted in
 * whatever colour the visitor saved in My Garage. Shared by the parking bay
 * scene and the small garage-card previews.
 */

const PINK = 0xf45b91;
const BERRY = 0xb0245d;
const PALE = 0xffe4ef;

const COLOUR_MAP: Record<string, number> = {
  black: 0x272430,
  hitam: 0x272430,
  putih: 0xf3eef2,
  white: 0xf3eef2,
  silver: 0xc9c4cc,
  perak: 0xc9c4cc,
  grey: 0x8c8794,
  gray: 0x8c8794,
  kelabu: 0x8c8794,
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

export type CarModel = {
  group: THREE.Group;
  dispose: () => void;
};

export function buildCar(colour?: string | null): CarModel {
  const group = new THREE.Group();

  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.Material | THREE.BufferGeometry>(
    item: T,
  ): T => {
    if (item instanceof THREE.Material) materials.push(item);
    else geometries.push(item);
    return item;
  };

  const paint = track(
    new THREE.MeshPhysicalMaterial({
      color: colourToHex(colour),
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.22,
    }),
  );

  const chassisGeometry = track(
    new RoundedBoxGeometry(1.85, 0.52, 4.05, 4, 0.18),
  );
  const chassis = new THREE.Mesh(chassisGeometry, paint);
  chassis.position.y = 0.52;
  group.add(chassis);

  const cabinGeometry = track(new RoundedBoxGeometry(1.62, 0.56, 2.05, 4, 0.2));
  const cabin = new THREE.Mesh(cabinGeometry, paint);
  cabin.position.set(0, 0.92, -0.15);
  group.add(cabin);

  const glassGeometry = track(new RoundedBoxGeometry(1.66, 0.3, 1.62, 4, 0.12));
  const glass = new THREE.Mesh(
    glassGeometry,
    track(
      new THREE.MeshStandardMaterial({
        color: 0x23222b,
        roughness: 0.14,
        metalness: 0.45,
      }),
    ),
  );
  glass.position.set(0, 1.0, -0.18);
  group.add(glass);

  const wheelGeometry = track(new THREE.CylinderGeometry(0.33, 0.33, 0.26, 24));
  const wheelMaterial = track(
    new THREE.MeshStandardMaterial({ color: 0x1e1c24, roughness: 0.85 }),
  );
  const hubGeometry = track(new THREE.CylinderGeometry(0.15, 0.15, 0.28, 20));
  const hubMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8d2dc,
      roughness: 0.35,
      metalness: 0.5,
    }),
  );

  for (const x of [-1, 1]) {
    for (const z of [-1.3, 1.32]) {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0.9 * x, 0.33, z);
      group.add(wheel);

      const hub = new THREE.Mesh(hubGeometry, hubMaterial);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(0.92 * x, 0.33, z);
      group.add(hub);
    }
  }

  const headlightGeometry = track(new THREE.BoxGeometry(0.44, 0.15, 0.1));
  const headlightMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff6f9,
      emissive: 0xffe4ef,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    }),
  );
  const tailGeometry = track(new THREE.BoxGeometry(0.44, 0.13, 0.1));
  const tailMaterial = track(
    new THREE.MeshStandardMaterial({
      color: BERRY,
      emissive: PINK,
      emissiveIntensity: 0.7,
      roughness: 0.4,
    }),
  );

  for (const x of [-1, 1]) {
    const headlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlight.position.set(0.56 * x, 0.62, 2.02);
    group.add(headlight);

    const tail = new THREE.Mesh(tailGeometry, tailMaterial);
    tail.position.set(0.56 * x, 0.64, -2.02);
    group.add(tail);
  }

  const shadow = createBlobShadow(1.7, 0.4);
  shadow.position.set(0, 0.03, 0.05);
  group.add(shadow);

  return {
    group,
    dispose: () => {
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
    },
  };
}

/** Floating PARKY pin, reused wherever we mark "your car is here". */
export function buildPin(scale = 1): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();

  const ballGeometry = new THREE.SphereGeometry(0.26 * scale, 32, 24);
  const coneGeometry = new THREE.ConeGeometry(0.26 * scale, 0.5 * scale, 32);
  const dotGeometry = new THREE.SphereGeometry(0.095 * scale, 20, 16);

  const pinMaterial = new THREE.MeshStandardMaterial({
    color: BERRY,
    roughness: 0.3,
  });
  const dotMaterial = new THREE.MeshBasicMaterial({ color: PALE });

  const ball = new THREE.Mesh(ballGeometry, pinMaterial);
  group.add(ball);

  const tip = new THREE.Mesh(coneGeometry, pinMaterial);
  tip.position.y = -0.35 * scale;
  tip.rotation.x = Math.PI;
  group.add(tip);

  const dot = new THREE.Mesh(dotGeometry, dotMaterial);
  dot.position.z = 0.2 * scale;
  group.add(dot);

  return {
    group,
    dispose: () => {
      ballGeometry.dispose();
      coneGeometry.dispose();
      dotGeometry.dispose();
      pinMaterial.dispose();
      dotMaterial.dispose();
    },
  };
}
