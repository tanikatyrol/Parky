import * as THREE from "three";
import { createBlobShadow, type StageFrame } from "./stage";

/**
 * PARKY as a chibi pink panda: oversized head, glossy panda eyes with double
 * glints, dark ears and eye patches, tiny chubby body. Built from primitives
 * so he can be spun, booped and blinked without shipping a GLB model.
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
const PATCH = 0xb0245d;
const POP = 0xd6336f;
const WHITE = 0xffffff;
const INK = 0x241f27;
const CHEEK = 0xff9dc0;
const PALE = 0xffe4ef;

function pandaSkin(color: number, roughness = 0.44) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
}

export function createMascot(mood: MascotMood): MascotModel {
  const root = new THREE.Group();

  const spin = new THREE.Group();
  root.add(spin);

  const bob = new THREE.Group();
  spin.add(bob);

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: PINK,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.45,
    clearcoatRoughness: 0.45,
  });
  const patchMaterial = pandaSkin(PATCH, 0.5);
  const popMaterial = pandaSkin(POP, 0.5);
  const whiteMaterial = pandaSkin(WHITE, 0.55);
  const cheekMaterial = pandaSkin(CHEEK, 0.8);
  const inkMaterial = new THREE.MeshStandardMaterial({
    color: INK,
    roughness: 0.16,
    metalness: 0.05,
  });
  const glintMaterial = new THREE.MeshBasicMaterial({ color: WHITE });

  // ---- Tiny body --------------------------------------------------------
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 48, 36),
    bodyMaterial,
  );
  body.scale.set(1, 1.04, 0.94);
  body.position.y = -0.5;
  bob.add(body);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 36, 28),
    whiteMaterial,
  );
  belly.scale.set(1, 0.92, 0.46);
  belly.position.set(0, -0.44, 0.32);
  bob.add(belly);

  const feetGeometry = new THREE.SphereGeometry(0.2, 28, 20);
  for (const direction of [-1, 1]) {
    const foot = new THREE.Mesh(feetGeometry, whiteMaterial);
    foot.scale.set(1.05, 0.6, 1.25);
    foot.position.set(0.36 * direction, -0.98, 0.18);
    bob.add(foot);
  }

  const arms: THREE.Group[] = [];
  const armGeometry = new THREE.CapsuleGeometry(0.1, 0.18, 6, 16);
  const pawGeometry = new THREE.SphereGeometry(0.135, 24, 18);

  for (const direction of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.52 * direction, -0.3, 0.16);
    shoulder.rotation.z = -0.62 * direction;

    const arm = new THREE.Mesh(armGeometry, bodyMaterial);
    arm.position.y = -0.16;
    shoulder.add(arm);

    const paw = new THREE.Mesh(pawGeometry, whiteMaterial);
    paw.position.y = -0.32;
    shoulder.add(paw);

    bob.add(shoulder);
    arms.push(shoulder);
  }

  // ---- Big head ---------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  bob.add(head);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 64, 48),
    bodyMaterial,
  );
  skull.scale.set(1, 0.95, 0.96);
  head.add(skull);

  // Panda ears
  const earGeometry = new THREE.SphereGeometry(0.3, 32, 24);
  for (const direction of [-1, 1]) {
    const ear = new THREE.Mesh(earGeometry, patchMaterial);
    ear.scale.set(1, 1, 0.72);
    ear.position.set(0.62 * direction, 0.7, -0.04);
    head.add(ear);

    const innerEar = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 16),
      popMaterial,
    );
    innerEar.scale.set(1, 1, 0.4);
    innerEar.position.set(0.62 * direction, 0.68, 0.16);
    head.add(innerEar);
  }

  // Panda eye patches
  const patchGeometry = new THREE.SphereGeometry(0.27, 32, 24);
  for (const direction of [-1, 1]) {
    const patch = new THREE.Mesh(patchGeometry, patchMaterial);
    patch.scale.set(0.95, 1.08, 0.42);
    patch.position.set(0.34 * direction, 0.15, 0.71);
    head.add(patch);
  }

  // Glossy eyes with two glints each
  const eyes = new THREE.Group();
  head.add(eyes);

  const eyeGeometry = new THREE.SphereGeometry(0.155, 32, 24);
  const glintGeometry = new THREE.SphereGeometry(0.052, 16, 12);
  const glintSmallGeometry = new THREE.SphereGeometry(0.026, 12, 10);

  for (const direction of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeometry, inkMaterial);
    eye.scale.set(1, 1.12, 0.55);
    eye.position.set(0.34 * direction, 0.16, 0.8);
    eyes.add(eye);

    const glint = new THREE.Mesh(glintGeometry, glintMaterial);
    glint.position.set(0.045 * direction, 0.07, 0.075);
    eye.add(glint);

    const glintSmall = new THREE.Mesh(glintSmallGeometry, glintMaterial);
    glintSmall.position.set(-0.055 * direction, -0.06, 0.075);
    eye.add(glintSmall);
  }

  // Muzzle, nose, smile, cheeks
  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 32, 24),
    whiteMaterial,
  );
  muzzle.scale.set(1.1, 0.74, 0.46);
  muzzle.position.set(0, -0.2, 0.78);
  head.add(muzzle);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 24, 18),
    inkMaterial,
  );
  nose.scale.set(1.3, 0.92, 0.85);
  nose.position.set(0, -0.07, 0.99);
  head.add(nose);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.021, 10, 28, Math.PI),
    inkMaterial,
  );
  mouth.position.set(0, -0.27, 0.99);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  const cheekGeometry = new THREE.SphereGeometry(0.17, 24, 18);
  for (const direction of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeometry, cheekMaterial);
    cheek.scale.set(1, 0.75, 0.32);
    cheek.position.set(0.63 * direction, -0.13, 0.6);
    head.add(cheek);
  }

  // ---- Floating parking pin --------------------------------------------
  const pin = new THREE.Group();
  pin.position.set(0, 2.05, 0);
  bob.add(pin);

  const pinBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 32, 24),
    popMaterial,
  );
  pin.add(pinBall);

  const pinTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.17, 0.32, 32),
    popMaterial,
  );
  pinTip.position.y = -0.22;
  pinTip.rotation.x = Math.PI;
  pin.add(pinTip);

  const pinDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 20, 16),
    new THREE.MeshBasicMaterial({ color: PALE }),
  );
  pinDot.position.z = 0.16;
  pin.add(pinDot);

  // ---- Ground -----------------------------------------------------------
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(1.75, 64),
    new THREE.MeshStandardMaterial({
      color: PALE,
      roughness: 0.9,
      metalness: 0,
      transparent: true,
      opacity: 0.7,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.24;
  root.add(ground);

  const shadow = createBlobShadow(1.05, 0.24);
  shadow.position.y = -1.22;
  root.add(shadow);

  // ---- Animation state --------------------------------------------------
  let jump = -1;
  let currentMood = mood;
  let blinkIn = 2.4;
  let blinkFor = 0;
  let headYaw = 0;

  function triggerJump() {
    jump = 0;
  }

  function update({ dt, t, pointer, reduced }: StageFrame) {
    const idle = reduced ? 0 : t;

    const jumpProgress = jump >= 0 ? Math.min(jump, 1) : 1;
    const hop = jump >= 0 ? Math.sin(jumpProgress * Math.PI) * 0.55 : 0;
    const twist =
      jump >= 0 ? Math.sin(jumpProgress * Math.PI) * Math.PI * 2 : 0;

    spin.rotation.y = twist;

    if (jump >= 0) {
      jump += dt * 1.9;
      if (jump >= 1) jump = -1;
    }

    // Breathing, bobbing, a gentle waddle.
    bob.position.y = Math.sin(idle * 1.6) * 0.05 + hop;
    bob.rotation.z = Math.sin(idle * 1.1) * 0.025;

    const squash = 1 - hop * 0.09;
    body.scale.set(1 / squash, 1.06 * squash, 0.94 / squash);
    skull.scale.set(1 + hop * 0.03, 0.95 * squash, 0.96 / squash);

    // Head tilts toward the pointer, and bobs on top of the body.
    const targetYaw = pointer.x * 0.26;
    headYaw += (targetYaw - headYaw) * Math.min(1, dt * 5);
    head.rotation.y = headYaw;
    head.rotation.x = -pointer.y * 0.12 + Math.sin(idle * 1.2) * 0.015;
    head.position.y = 0.62 + Math.sin(idle * 1.6 + 0.6) * 0.022 + hop * 0.06;

    // Blinking: shut the eyes for a beat every few seconds.
    if (!reduced) {
      if (blinkFor > 0) {
        blinkFor -= dt;
      } else {
        blinkIn -= dt;
        if (blinkIn <= 0) {
          blinkFor = 0.13;
          blinkIn = 2.6 + (t % 1.7);
        }
      }
    }

    const blinking = blinkFor > 0;
    const squint = jump >= 0 ? 1 - Math.sin(jumpProgress * Math.PI) * 0.55 : 1;
    eyes.scale.y = blinking ? 0.12 : squint;

    // Mood-driven arms.
    const waving = currentMood === "wave";
    const pointing = currentMood === "find";

    arms.forEach((shoulder, index) => {
      const isRight = index === 1;
      const base = -0.5 * (isRight ? 1 : -1);

      if (waving && isRight) {
        shoulder.rotation.z = base - 0.95 + Math.sin(idle * 9) * 0.4;
        return;
      }

      if (pointing && isRight) {
        shoulder.rotation.z = base - 0.5;
        shoulder.rotation.x = -0.7;
        return;
      }

      shoulder.rotation.z =
        base + Math.sin(idle * 1.7 + index) * 0.08 + hop * 0.35;
      shoulder.rotation.x = 0;
    });

    pin.position.y = 2.05 + Math.sin(idle * 2.1) * 0.1 + hop * 0.2;
    pin.rotation.y = idle * 0.9;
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
      patchMaterial.dispose();
      popMaterial.dispose();
      whiteMaterial.dispose();
      cheekMaterial.dispose();
      inkMaterial.dispose();
      glintMaterial.dispose();
      earGeometry.dispose();
      patchGeometry.dispose();
      eyeGeometry.dispose();
      glintGeometry.dispose();
      glintSmallGeometry.dispose();
      cheekGeometry.dispose();
      feetGeometry.dispose();
      armGeometry.dispose();
      pawGeometry.dispose();
    },
  };
}
