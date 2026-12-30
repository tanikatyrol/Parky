import * as THREE from "three";
import { buildCar, buildPin, colourToHex } from "./car-model";
import { type StageFrame } from "./stage";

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
const PALE = 0xffe4ef;

export function createParkingBay(carColour?: string | null): ParkingBayModel {
  const root = new THREE.Group();
  root.rotation.y = -0.42;

  const world = new THREE.Group();
  root.add(world);

  // ---- Slab & paint -----------------------------------------------------
  const asphaltGeometry = new THREE.BoxGeometry(5.4, 0.34, 7.1);
  const asphaltMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b3541,
    roughness: 0.92,
    metalness: 0.04,
  });

  const asphalt = new THREE.Mesh(asphaltGeometry, asphaltMaterial);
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

  const backLineGeometry = new THREE.BoxGeometry(4.6, 0.04, 0.09);
  const backLine = new THREE.Mesh(backLineGeometry, paint);
  backLine.position.set(0, 0.005, -2.75);
  world.add(backLine);

  const wheelStopGeometry = new THREE.BoxGeometry(1.5, 0.16, 0.24);
  const wheelStopMaterial = new THREE.MeshStandardMaterial({
    color: PALE,
    roughness: 0.7,
  });
  const wheelStop = new THREE.Mesh(wheelStopGeometry, wheelStopMaterial);
  wheelStop.position.set(0, 0.08, -2.35);
  world.add(wheelStop);

  // ---- Car --------------------------------------------------------------
  const car = buildCar(carColour);
  world.add(car.group);

  // ---- Floating pin & ground ring --------------------------------------
  const pin = buildPin();
  pin.group.position.set(0, 2.55, 0);
  world.add(pin.group);

  const ringGeometry = new THREE.TorusGeometry(1.35, 0.05, 12, 64);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: PINK,
    transparent: true,
    opacity: 0.55,
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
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

    car.group.position.y = bounce;
    car.group.rotation.z =
      hop >= 0 ? Math.sin(hopProgress * Math.PI * 2) * 0.03 : 0;

    const idle = reduced ? 0 : t;
    pin.group.position.y = 2.55 + Math.sin(idle * 1.9) * 0.12 + bounce * 0.5;
    pin.group.rotation.y = idle * 0.8;

    const pulse = reduced ? 0.5 : (Math.sin(idle * 1.5) + 1) / 2;
    const scale = 1 + pulse * 0.14;
    ring.scale.set(scale, scale, 1);
    ringMaterial.opacity = 0.5 - pulse * 0.28;
  }

  return {
    root,
    triggerHop: () => {
      hop = 0;
    },
    update,
    dispose: () => {
      asphaltGeometry.dispose();
      asphaltMaterial.dispose();
      lineGeometry.dispose();
      backLineGeometry.dispose();
      wheelStopGeometry.dispose();
      wheelStopMaterial.dispose();
      paint.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      car.dispose();
      pin.dispose();
    },
  };
}

export const PARKY_BAY_CAMERA = {
  position: [4.9, 4.4, 6.4] as [number, number, number],
  lookAt: [0, 0.9, 0] as [number, number, number],
  fov: 30,
};

export { colourToHex };
