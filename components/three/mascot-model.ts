import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createBlobShadow, type StageFrame } from "./stage";

/**
 * PARKY: a single egg-shaped buddy in a pink hood — huge glossy eyes, button
 * nose, mitten hands, stubby boots, a "P" badge on the belly and a map pin
 * with a hole floating overhead. All primitives, so he can be spun, booped
 * and blinked without shipping a GLB model.
 */

/**
 * hello -> one hand raised in greeting (the reference pose)
 * wave  -> arm waves, like a hello on the auth screens
 * save  -> pats the "P" badge after a bay is saved
 * find  -> points the way back to the car
 */
export type MascotMood = "hello" | "wave" | "save" | "find";

export type MascotModel = {
  /** Rotate this group from pointer drag. */
  root: THREE.Group;
  triggerJump: () => void;
  setMood: (mood: MascotMood) => void;
  update: (frame: StageFrame) => void;
  dispose: () => void;
};

const HOOD = 0xef5a8e;
const HOOD_DEEP = 0xe14c82;
const SHELL = 0xfdecf3;
const HEM = 0xf9bdd3;
const BLUSH = 0xf79dbb;
const NOSE = 0xf278a6;
const LIMB = 0xef7fa9;
const BOOT = 0x4a4a4f;
const EYE = 0x33243a;
const BADGE = 0xf2a9c5;
const WHITE = 0xffffff;

function skin(color: number, roughness = 0.38, clearcoat = 0.5) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0,
    clearcoat,
    clearcoatRoughness: 0.35,
  });
}

export function createMascot(mood: MascotMood): MascotModel {
  const root = new THREE.Group();

  const spin = new THREE.Group();
  root.add(spin);

  const bob = new THREE.Group();
  spin.add(bob);

  const disposables: Array<{ dispose: () => void }> = [];
  const keep = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const shellMaterial = keep(skin(SHELL, 0.42, 0.45));
  const hoodMaterial = keep(skin(HOOD, 0.3, 0.75));
  hoodMaterial.side = THREE.DoubleSide;
  const hoodDeepMaterial = keep(skin(HOOD_DEEP, 0.3, 0.7));
  const hemMaterial = keep(skin(HEM, 0.5, 0.3));
  hemMaterial.side = THREE.DoubleSide;
  const limbMaterial = keep(skin(LIMB, 0.34, 0.6));
  const bootMaterial = keep(
    new THREE.MeshStandardMaterial({
      color: BOOT,
      roughness: 0.55,
      metalness: 0.15,
    }),
  );
  const blushMaterial = keep(skin(BLUSH, 0.85, 0.05));
  const noseMaterial = keep(skin(NOSE, 0.5, 0.3));
  const eyeMaterial = keep(
    new THREE.MeshStandardMaterial({
      color: EYE,
      roughness: 0.12,
      metalness: 0.05,
    }),
  );
  const glintMaterial = keep(new THREE.MeshBasicMaterial({ color: WHITE }));
  const whiteMaterial = keep(skin(WHITE, 0.45, 0.3));
  const badgeMaterial = keep(skin(BADGE, 0.55, 0.2));

  // ---- Egg body ---------------------------------------------------------
  const shellGeometry = keep(new THREE.SphereGeometry(1, 64, 48));
  const shell = new THREE.Mesh(shellGeometry, shellMaterial);
  shell.scale.set(1, 1.12, 0.95);
  shell.position.y = 0.12;
  bob.add(shell);

  // ---- Pink hood --------------------------------------------------------
  const hoodGeometry = keep(
    new THREE.SphereGeometry(1, 64, 48, 0, Math.PI * 2, 0, 0.82),
  );
  const hood = new THREE.Mesh(hoodGeometry, hoodMaterial);
  hood.scale.set(1.02, 1.135, 0.975);
  hood.position.y = 0.12;
  bob.add(hood);

  // The brim dips to a little peak at the front, like the reference.
  const brimGeometry = keep(new THREE.SphereGeometry(0.24, 32, 24));
  const brim = new THREE.Mesh(brimGeometry, hoodMaterial);
  brim.scale.set(1.45, 0.7, 0.55);
  brim.position.set(0, 0.875, 0.63);
  bob.add(brim);

  // Soft pink hem around the bottom of the egg.
  const hemGeometry = keep(
    new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 2.35, 0.79),
  );
  const hem = new THREE.Mesh(hemGeometry, hemMaterial);
  hem.scale.set(1.008, 1.125, 0.958);
  hem.position.y = 0.12;
  bob.add(hem);

  // ---- Face -------------------------------------------------------------
  const eyes = new THREE.Group();
  bob.add(eyes);

  const eyeGeometry = keep(new THREE.SphereGeometry(0.235, 40, 32));
  const glintGeometry = keep(new THREE.SphereGeometry(0.072, 18, 14));
  const glintSmallGeometry = keep(new THREE.SphereGeometry(0.036, 14, 12));

  for (const direction of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    eye.scale.set(1, 1.16, 0.52);
    eye.position.set(0.38 * direction, 0.4, 0.83);
    eyes.add(eye);

    const glint = new THREE.Mesh(glintGeometry, glintMaterial);
    glint.position.set(0.062 * direction, 0.085, 0.1);
    eye.add(glint);

    const glintSmall = new THREE.Mesh(glintSmallGeometry, glintMaterial);
    glintSmall.position.set(-0.07 * direction, -0.085, 0.1);
    eye.add(glintSmall);
  }

  const nose = new THREE.Mesh(
    keep(new THREE.SphereGeometry(0.072, 24, 18)),
    noseMaterial,
  );
  nose.scale.set(1.35, 0.95, 0.7);
  nose.position.set(0, 0.16, 0.98);
  bob.add(nose);

  const mouth = new THREE.Mesh(
    keep(new THREE.TorusGeometry(0.105, 0.019, 10, 28, Math.PI)),
    eyeMaterial,
  );
  mouth.position.set(0, 0.02, 0.97);
  mouth.rotation.z = Math.PI;
  bob.add(mouth);

  const blushGeometry = keep(new THREE.SphereGeometry(0.15, 28, 20));
  for (const direction of [-1, 1]) {
    const blush = new THREE.Mesh(blushGeometry, blushMaterial);
    blush.scale.set(1, 0.66, 0.3);
    blush.position.set(0.57 * direction, 0.03, 0.74);
    bob.add(blush);
  }

  // ---- "P" badge on the belly ------------------------------------------
  const plate = new THREE.Mesh(
    keep(new RoundedBoxGeometry(0.38, 0.44, 0.1, 4, 0.09)),
    whiteMaterial,
  );
  plate.position.set(0, -0.46, 0.77);
  plate.rotation.x = -0.12;
  bob.add(plate);

  const stem = new THREE.Mesh(
    keep(new RoundedBoxGeometry(0.07, 0.26, 0.07, 3, 0.03)),
    badgeMaterial,
  );
  stem.position.set(-0.06, -0.47, 0.84);
  bob.add(stem);

  const bowl = new THREE.Mesh(
    keep(new THREE.TorusGeometry(0.077, 0.034, 10, 24, Math.PI)),
    badgeMaterial,
  );
  bowl.position.set(-0.06, -0.38, 0.84);
  bowl.rotation.z = -Math.PI / 2;
  bob.add(bowl);

  // ---- Mitten arms ------------------------------------------------------
  const arms: THREE.Group[] = [];
  const armGeometry = keep(new THREE.CapsuleGeometry(0.115, 0.18, 6, 18));
  const mittenGeometry = keep(new THREE.SphereGeometry(0.145, 26, 20));

  for (const direction of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.9 * direction, -0.06, 0.13);
    shoulder.rotation.z = -0.16 * direction;

    const arm = new THREE.Mesh(armGeometry, limbMaterial);
    arm.position.y = -0.16;
    shoulder.add(arm);

    const mitten = new THREE.Mesh(mittenGeometry, limbMaterial);
    mitten.position.y = -0.34;
    mitten.scale.set(1, 1.12, 0.9);
    shoulder.add(mitten);

    bob.add(shoulder);
    arms.push(shoulder);
  }

  // ---- Stubby legs and boots -------------------------------------------
  const legGeometry = keep(new THREE.CapsuleGeometry(0.13, 0.12, 6, 18));
  const bootGeometry = keep(new RoundedBoxGeometry(0.3, 0.21, 0.38, 4, 0.08));

  for (const direction of [-1, 1]) {
    const leg = new THREE.Mesh(legGeometry, limbMaterial);
    leg.position.set(0.33 * direction, -1.02, 0.02);
    bob.add(leg);

    const boot = new THREE.Mesh(bootGeometry, bootMaterial);
    boot.position.set(0.33 * direction, -1.19, 0.05);
    bob.add(boot);
  }

  // ---- Map pin with a hole ---------------------------------------------
  const pin = new THREE.Group();
  pin.position.set(0, 1.78, 0);
  bob.add(pin);

  const ring = new THREE.Mesh(
    keep(new THREE.TorusGeometry(0.13, 0.058, 16, 36)),
    hoodDeepMaterial,
  );
  pin.add(ring);

  const pinTip = new THREE.Mesh(
    keep(new THREE.ConeGeometry(0.185, 0.34, 36)),
    hoodDeepMaterial,
  );
  pinTip.position.y = -0.24;
  pinTip.rotation.x = Math.PI;
  pin.add(pinTip);

  // ---- Ground -----------------------------------------------------------
  const shadow = createBlobShadow(0.98, 0.22);
  shadow.position.y = -1.31;
  root.add(shadow);

  // ---- Animation --------------------------------------------------------
  let jump = -1;
  let currentMood = mood;
  let blinkIn = 2.2;
  let blinkFor = 0;
  let lean = 0;
  let pinDip = 0;

  function triggerJump() {
    jump = 0;
  }

  function update({ dt, t, pointer, reduced }: StageFrame) {
    const idle = reduced ? 0 : t;

    const jumpProgress = jump >= 0 ? Math.min(jump, 1) : 1;
    const hop = jump >= 0 ? Math.sin(jumpProgress * Math.PI) * 0.58 : 0;
    const twist =
      jump >= 0 ? Math.sin(jumpProgress * Math.PI) * Math.PI * 2 : 0;

    spin.rotation.y = twist;

    if (jump >= 0) {
      jump += dt * 1.85;
      if (jump >= 1) jump = -1;
    }

    // Breathe, bob and lean toward the pointer.
    const leanTarget = pointer.x * 0.18;
    lean += (leanTarget - lean) * Math.min(1, dt * 5);

    bob.rotation.y = lean;
    bob.rotation.z =
      Math.sin(idle * 1.15) * 0.02 + (jump >= 0 ? hop * 0.05 : 0);
    bob.position.y = Math.sin(idle * 1.55) * 0.055 + hop;

    const squash = 1 - hop * 0.11;
    shell.scale.set(1 / squash, 1.12 * squash, 0.95 / squash);
    hood.scale.set(1.02 / squash, 1.135 * squash, 0.975 / squash);
    hem.scale.set(1.008 / squash, 1.125 * squash, 0.958 / squash);

    // Blink: shut the eyes for a beat every few seconds.
    if (!reduced) {
      if (blinkFor > 0) {
        blinkFor -= dt;
      } else {
        blinkIn -= dt;
        if (blinkIn <= 0) {
          blinkFor = 0.12;
          blinkIn = 2.4 + (t % 1.9);
        }
      }
    }

    const squint = jump >= 0 ? 1 - Math.sin(jumpProgress * Math.PI) * 0.5 : 1;
    eyes.scale.y = blinkFor > 0 ? 0.1 : squint;

    // Arms: the right one greets, waves, pats the badge or points the way.
    const waving = currentMood === "wave";
    const greeting = currentMood === "hello";
    const saving = currentMood === "save";
    const pointing = currentMood === "find";

    pinDip += ((saving ? 1 : 0) - pinDip) * Math.min(1, dt * 4);

    arms.forEach((shoulder, index) => {
      const isRight = index === 1;
      const base = 0.16 * (isRight ? 1 : -1);

      if (waving && isRight) {
        shoulder.rotation.z = 1.95 + Math.sin(idle * 8.5) * 0.3;
        shoulder.rotation.x = -0.15;
        return;
      }

      if (greeting && isRight) {
        shoulder.rotation.z = 2.05 + Math.sin(idle * 1.7) * 0.07;
        shoulder.rotation.x = -0.2;
        return;
      }

      if (saving && isRight) {
        // A happy little raise: the badge gets a pat, no limb through the shell.
        shoulder.rotation.z = 0.72 + Math.sin(idle * 5.6) * 0.14;
        shoulder.rotation.x = -0.42;
        return;
      }

      if (pointing && isRight) {
        shoulder.rotation.z = 1.15;
        shoulder.rotation.x = -0.75;
        return;
      }

      shoulder.rotation.z =
        base + Math.sin(idle * 1.5 + index) * 0.08 + hop * 0.3;
      shoulder.rotation.x = 0;
    });

    pin.position.y =
      1.78 - pinDip * 0.16 + Math.sin(idle * 2.05) * 0.1 + hop * 0.25;
    pin.rotation.z = Math.sin(idle * 1.3) * 0.06;
  }

  return {
    root,
    triggerJump,
    setMood: (next) => {
      currentMood = next;
    },
    update,
    dispose: () => {
      disposables.forEach((item) => item.dispose());
    },
  };
}
