import * as THREE from "three";
import { createBlobShadow, type StageFrame } from "./stage";

/**
 * PARKY, built out of primitives so the mascot can be spun, booped and lit
 * like a real 3D character without shipping a GLB model.
 */

export type MascotMood = "hello" | "wave" | "find";

export type MascotModel = {
  /** Rotate this group from pointer drag. */
  root: THREE.Group;
  triggerJump: () => void;
  setMood: (mood: MascotMood) => void;
  update: (frame: StageFrame) => void;
  dispose: () => void;
};

const PINK = 0xf45b91;
const BERRY = 0xb0245d;
const WHITE = 0xffffff;
const INK = 0x29252b;
const CHEEK = 0xff9dbd;
const PALE = 0xffe4ef;

function softMaterial(color: number, roughness = 0.42) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
}

export function createMascot(mood: MascotMood): MascotModel {
  const root = new THREE.Group();

  const spin = new THREE.Group();
  root.add(spin);

  const bob = new THREE.Group();
  spin.add(bob);

  // ---- Body -------------------------------------------------------------
  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: PINK,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.6,
    clearcoatRoughness: 0.32,
  });

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 48),
    bodyMaterial,
  );
  body.scale.set(1, 1.04, 0.96);
  bob.add(body);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 32),
    softMaterial(WHITE, 0.55),
  );
  belly.scale.set(0.6, 0.52, 0.34);
  belly.position.set(0, -0.22, 0.66);
  bob.add(belly);

  // ---- Face -------------------------------------------------------------
  const face = new THREE.Group();
  bob.add(face);

  const eyeMaterial = softMaterial(INK, 0.24);
  const eyeGeometry = new THREE.SphereGeometry(0.135, 32, 24);

  const eyes = new THREE.Group();
  face.add(eyes);

  for (const direction of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    eye.scale.set(1, 1.3, 0.55);
    eye.position.set(0.315 * direction, 0.2, 0.845);
    eyes.add(eye);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 16, 12),
      new THREE.MeshBasicMaterial({ color: WHITE }),
    );
    glint.position.set(0.035 * direction, 0.075, 0.075);
    eye.add(glint);
  }

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.031, 12, 40, Math.PI),
    softMaterial(BERRY, 0.4),
  );
  smile.position.set(0, -0.02, 0.9);
  smile.rotation.z = Math.PI;
  face.add(smile);

  const cheekGeometry = new THREE.SphereGeometry(0.095, 24, 18);
  const cheekMaterial = softMaterial(CHEEK, 0.75);

  for (const direction of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeometry, cheekMaterial);
    cheek.scale.set(1, 0.66, 0.35);
    cheek.position.set(0.5 * direction, -0.08, 0.76);
    face.add(cheek);
  }

  // ---- Arms -------------------------------------------------------------
  const arms: THREE.Group[] = [];
  const armGeometry = new THREE.CapsuleGeometry(0.125, 0.3, 8, 20);

  for (const direction of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.88 * direction, 0.16, 0.06);
    shoulder.rotation.z = -0.42 * direction;

    const arm = new THREE.Mesh(armGeometry, bodyMaterial);
    arm.position.y = -0.26;
    shoulder.add(arm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 24, 18),
      softMaterial(WHITE, 0.5),
    );
    hand.position.y = -0.5;
    shoulder.add(hand);

    bob.add(shoulder);
    arms.push(shoulder);
  }

  // ---- Feet -------------------------------------------------------------
  const footGeometry = new THREE.SphereGeometry(0.26, 28, 20);
  const footMaterial = softMaterial(WHITE, 0.5);

  for (const direction of [-1, 1]) {
    const foot = new THREE.Mesh(footGeometry, footMaterial);
    foot.scale.set(1.1, 0.6, 1.35);
    foot.position.set(0.34 * direction, -0.98, 0.12);
    bob.add(foot);
  }

  // ---- Floating parking pin --------------------------------------------
  const pin = new THREE.Group();
  pin.position.set(0, 1.72, 0);
  spin.add(pin);

  const pinBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 32, 24),
    softMaterial(BERRY, 0.3),
  );
  pin.add(pinBall);

  const pinTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.4, 32),
    softMaterial(BERRY, 0.3),
  );
  pinTip.position.y = -0.27;
  pinTip.rotation.x = Math.PI;
  pin.add(pinTip);

  const pinDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 20, 16),
    new THREE.MeshBasicMaterial({ color: PALE }),
  );
  pinDot.position.z = 0.16;
  pin.add(pinDot);

  // ---- Ground -----------------------------------------------------------
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(1.9, 64),
    new THREE.MeshStandardMaterial({
      color: PALE,
      roughness: 0.9,
      metalness: 0,
      transparent: true,
      opacity: 0.75,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.16;
  root.add(ground);

  const shadow = createBlobShadow(1.15, 0.26);
  shadow.position.y = -1.14;
  root.add(shadow);

  // ---- Animation state --------------------------------------------------
  let jump = -1;
  let idle = 0;
  let currentMood = mood;

  const baseArmZ = [0.42, -0.42];

  function triggerJump() {
    jump = 0;
  }

  function update({ dt, t, pointer, reduced }: StageFrame) {
    idle = reduced ? 0 : t;

    const jumpProgress = jump >= 0 ? Math.min(jump, 1) : 1;
    const hop = jump >= 0 ? Math.sin(jumpProgress * Math.PI) * 0.62 : 0;
    const twist =
      jump >= 0 ? Math.sin(jumpProgress * Math.PI) * Math.PI * 2 : 0;

    spin.rotation.y = twist;

    if (jump >= 0) {
      jump += dt * 1.65;
      if (jump >= 1) jump = -1;
    }

    bob.position.y = Math.sin(idle * 1.7) * 0.06 + hop;
    bob.rotation.z = Math.sin(idle * 0.9) * 0.02;

    const squash = 1 - hop * 0.08;
    body.scale.set(1 / squash, 1.04 * squash, 0.96 / squash);

    pin.position.y = 1.72 + Math.sin(idle * 2.1) * 0.09 + hop * 0.35;
    pin.rotation.y = idle * 0.9;

    // Eyes follow the pointer, and squeeze shut mid-hop.
    eyes.rotation.y +=
      (pointer.x * 0.16 - eyes.rotation.y) * Math.min(1, dt * 6);
    eyes.rotation.x +=
      (-pointer.y * 0.12 - eyes.rotation.x) * Math.min(1, dt * 6);
    const squint = jump >= 0 ? 1 - Math.sin(jumpProgress * Math.PI) * 0.62 : 1;
    eyes.scale.y = squint;

    const waving = currentMood === "wave";
    const pointing = currentMood === "find";

    arms.forEach((shoulder, index) => {
      const isRight = index === 1;
      const base = baseArmZ[index];

      if (waving && isRight) {
        shoulder.rotation.z = base - 0.75 + Math.sin(idle * 9) * 0.38;
        return;
      }

      if (pointing && isRight) {
        shoulder.rotation.z = base - 0.35;
        shoulder.rotation.x = -0.55;
        return;
      }

      shoulder.rotation.z =
        base +
        Math.sin(idle * 1.6 + index) * 0.07 +
        hop * 0.4 * (isRight ? -1 : 1);
      shoulder.rotation.x = 0;
    });

    // Drag rotation is applied by the component through `root`.
  }

  return {
    root,
    triggerJump,
    setMood: (next) => {
      currentMood = next;
    },
    update,
    dispose: () => {
      bodyMaterial.dispose();
      eyeMaterial.dispose();
      eyeGeometry.dispose();
      cheekGeometry.dispose();
      cheekMaterial.dispose();
      armGeometry.dispose();
      footGeometry.dispose();
      footMaterial.dispose();
    },
  };
}
