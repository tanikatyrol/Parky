import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createBlobShadow, type StageFrame } from "./stage";

/**
 * PARKY: a single egg-shaped buddy in a pink hood — huge glossy eyes, button
 * nose, mitten hands, chubby boots, a "P" badge on the belly and a map pin
 * with a hole floating overhead.
 *
 * Everything is primitives plus one generated gradient texture, so he can be
 * spun, booped and blinked without shipping a GLB model. The glossy, toy-like
 * read comes from MeshPhysicalMaterial (clearcoat) plus the studio environment
 * map that `runStage` puts on the scene.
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

const HOOD = 0xf0578d;
const HOOD_DEEP = 0xe04678;
const SHELL_TOP = 0xfff9fb;
const SHELL_FACE = 0xfff2f7;
const SHELL_LOW = 0xf8bcd4;
const BLUSH = 0xfbb0c9;
const NOSE = 0xf26b87;
const LIMB = 0xee548a;
const BOOT = 0x4d4347;
const EYE_OUTER = 0x3a2740;
const EYE_IRIS = 0x7a4155;
const EYE_PUPIL = 0x321521;
const BADGE_LETTER = 0xc78fa6;
const WHITE = 0xffffff;
const MOUTH = 0x4d2534;

function skin(color: number, roughness = 0.38, clearcoat = 0.6) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0,
    clearcoat,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.9,
  });
}

/** Squeezes a unit sphere into a pear: narrower on top, chubbier at the base. */
function pear(geometry: THREE.BufferGeometry, amount = 0.1) {
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const factor = 1 - amount * position.getY(i);
    position.setX(i, position.getX(i) * factor);
    position.setZ(i, position.getZ(i) * factor);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Hood surface: a cap whose lower edge is deeper at the back and shallower at
 * the front, so the pink frames the face like a real hood instead of sitting
 * on the head like a cap. A small bump at the front makes the little peak the
 * reference has over the brow.
 */
/** Polar angle of the hood edge at a given azimuth: sits just above the eyes. */
function hoodRimTheta(phi: number) {
  const a = Math.abs(Math.atan2(Math.sin(phi), Math.cos(phi)));
  return 1.03 + 0.55 * Math.pow(a / Math.PI, 1.6);
}

/** Closed curve tracing the hood opening, used for the rolled hem. */
function hoodRimCurve(segments = 128) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const phi = (i / segments) * Math.PI * 2;
    const theta = hoodRimTheta(phi);
    const sin = Math.sin(theta);
    const y = Math.cos(theta);
    const taper = 1 - 0.1 * y;
    points.push(
      new THREE.Vector3(
        sin * Math.sin(phi) * taper,
        y,
        sin * Math.cos(phi) * taper,
      ),
    );
  }
  return new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.5);
}

function hoodGeometry(segments = 96, rings = 56) {
  const thetaMax = hoodRimTheta;

  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= rings; iy++) {
    // bias the rings towards the rim so the opening edge stays smooth
    const v = Math.pow(iy / rings, 0.78);
    for (let ix = 0; ix <= segments; ix++) {
      const phi = (ix / segments) * Math.PI * 2;
      const theta = v * thetaMax(phi);
      const sin = Math.sin(theta);
      const x = sin * Math.sin(phi);
      const y = Math.cos(theta);
      const z = sin * Math.cos(phi);
      const taper = 1 - 0.1 * y;
      positions.push(x * taper, y, z * taper);
      normals.push(x, y, z);
    }
  }

  for (let iy = 0; iy < rings; iy++) {
    for (let ix = 0; ix < segments; ix++) {
      const a = iy * (segments + 1) + ix;
      const b = a + 1;
      const c = a + segments + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

/**
 * Vertical cream-to-pink gradient for the body. A DataTexture (not a canvas)
 * so it works during SSR and inside the offline preview renderer too.
 */
function bodyGradient(): THREE.DataTexture {
  const height = 96;
  const data = new Uint8Array(4 * height);
  const top = new THREE.Color(SHELL_TOP);
  const face = new THREE.Color(SHELL_FACE);
  const low = new THREE.Color(SHELL_LOW);
  const mixed = new THREE.Color();

  for (let row = 0; row < height; row++) {
    // texture row 0 maps to the bottom of the sphere
    const t = row / (height - 1);
    if (t < 0.35) {
      mixed.copy(low).lerp(face, t / 0.35);
    } else {
      mixed.copy(face).lerp(top, (t - 0.35) / 0.65);
    }
    data[row * 4] = Math.round(mixed.r * 255);
    data[row * 4 + 1] = Math.round(mixed.g * 255);
    data[row * 4 + 2] = Math.round(mixed.b * 255);
    data[row * 4 + 3] = 255;
  }

  const texture = new THREE.DataTexture(data, 1, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

/** Multi-stop vertical gradient; stops run bottom (t=0) to top (t=1). */
function gradient(stops: Array<[number, number]>): THREE.DataTexture {
  const height = 64;
  const data = new Uint8Array(4 * height);
  const points = stops.map(
    ([t, color]) => [t, new THREE.Color(color)] as const,
  );
  const mixed = new THREE.Color();

  for (let row = 0; row < height; row++) {
    const t = row / (height - 1);
    let index = 0;
    while (index < points.length - 2 && t > points[index + 1][0]) index++;
    const [t0, c0] = points[index];
    const [t1, c1] = points[Math.min(index + 1, points.length - 1)];
    const span = t1 - t0 || 1;
    mixed.copy(c0).lerp(c1, Math.min(1, Math.max(0, (t - t0) / span)));
    data[row * 4] = Math.round(mixed.r * 255);
    data[row * 4 + 1] = Math.round(mixed.g * 255);
    data[row * 4 + 2] = Math.round(mixed.b * 255);
    data[row * 4 + 3] = 255;
  }

  const texture = new THREE.DataTexture(data, 1, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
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

  const shellMaterial = keep(
    new THREE.MeshPhysicalMaterial({
      map: keep(bodyGradient()),
      roughness: 0.46,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.85,
    }),
  );
  const hoodMaterial = keep(skin(HOOD, 0.26, 0.85));
  const hoodRimMaterial = keep(skin(HOOD_DEEP, 0.28, 0.8));
  const limbMaterial = keep(skin(LIMB, 0.34, 0.65));
  const bootMaterial = keep(
    new THREE.MeshPhysicalMaterial({
      color: BOOT,
      roughness: 0.45,
      metalness: 0.1,
      clearcoat: 0.4,
      clearcoatRoughness: 0.35,
    }),
  );
  const blushMaterial = keep(
    new THREE.MeshPhysicalMaterial({
      color: BLUSH,
      roughness: 0.7,
      clearcoat: 0.2,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  const noseMaterial = keep(skin(NOSE, 0.42, 0.4));
  const eyeOuterMaterial = keep(
    new THREE.MeshPhysicalMaterial({
      map: keep(
        gradient([
          [0, 0x2a1420],
          [0.55, 0x4a2b3c],
          [1, 0x7b4560],
        ]),
      ),
      roughness: 0.14,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.15,
    }),
  );
  const irisMaterial = keep(
    new THREE.MeshPhysicalMaterial({
      // #351824 -> #552A3B -> #B06882, straight off the reference SVG.
      map: keep(
        gradient([
          [0, 0x351824],
          [0.5, 0x552a3b],
          [1, 0xb06882],
        ]),
      ),
      roughness: 0.16,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.15,
    }),
  );
  const pupilMaterial = keep(skin(EYE_PUPIL, 0.08, 1));
  const glintMaterial = keep(new THREE.MeshBasicMaterial({ color: WHITE }));
  const whiteMaterial = keep(skin(0xfff8fa, 0.62, 0.25));
  const badgeMaterial = keep(skin(BADGE_LETTER, 0.45, 0.3));

  const BODY_Y = 0.1;
  const BODY_SCALE = new THREE.Vector3(0.978, 1.16, 0.95);

  // ---- Egg body ---------------------------------------------------------
  const shell = new THREE.Mesh(
    keep(pear(new THREE.SphereGeometry(1, 72, 54), 0.1)),
    shellMaterial,
  );
  shell.scale.copy(BODY_SCALE);
  shell.position.y = BODY_Y;
  bob.add(shell);

  // ---- Pink hood --------------------------------------------------------
  // A hood, not a cap: the pink wraps over the crown and down past the cheeks,
  // leaving a rounded opening for the face.
  const hoodGroup = new THREE.Group();
  hoodGroup.position.y = BODY_Y;
  hoodGroup.scale.set(1.014, 1.168, 1.008);
  bob.add(hoodGroup);

  const hood = new THREE.Mesh(keep(hoodGeometry()), hoodMaterial);
  hoodMaterial.side = THREE.DoubleSide;
  hoodGroup.add(hood);

  // Rolled hem: a soft tube along the opening, like the stitched edge of a
  // hoodie. It hides the raw geometry edge and catches the studio key light.
  const hem = new THREE.Mesh(
    keep(new THREE.TubeGeometry(hoodRimCurve(), 192, 0.022, 12, true)),
    hoodRimMaterial,
  );
  hoodGroup.add(hem);

  // ---- Face -------------------------------------------------------------
  const eyes = new THREE.Group();
  bob.add(eyes);

  const eyeOuterGeometry = keep(new THREE.SphereGeometry(0.224, 48, 36));
  const pupilGeometry = keep(new THREE.SphereGeometry(0.128, 36, 28));
  const glintGeometry = keep(new THREE.SphereGeometry(0.068, 20, 16));
  const glintSmallGeometry = keep(new THREE.SphereGeometry(0.032, 16, 12));

  const eyeGroups: THREE.Group[] = [];

  for (const direction of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0.414 * direction, 0.415, 0.85);
    eyes.add(eyeGroup);
    eyeGroups.push(eyeGroup);

    const outer = new THREE.Mesh(eyeOuterGeometry, eyeOuterMaterial);
    outer.scale.set(1, 1.08, 0.62);
    eyeGroup.add(outer);

    const iris = new THREE.Mesh(pupilGeometry, irisMaterial);
    iris.scale.set(1, 1.18, 0.34);
    iris.position.z = 0.086;
    eyeGroup.add(iris);

    const glint = new THREE.Mesh(glintGeometry, glintMaterial);
    glint.position.set(0.074 * direction, 0.112, 0.122);
    eyeGroup.add(glint);

    const glintSmall = new THREE.Mesh(glintSmallGeometry, glintMaterial);
    glintSmall.position.set(-0.084 * direction, -0.094, 0.13);
    eyeGroup.add(glintSmall);
  }

  const nose = new THREE.Mesh(
    keep(new THREE.SphereGeometry(0.05, 28, 20)),
    noseMaterial,
  );
  nose.scale.set(1.42, 0.92, 0.86);
  nose.position.set(0, 0.3, 0.925);
  bob.add(nose);

  const mouth = new THREE.Mesh(
    keep(new THREE.TorusGeometry(0.121, 0.022, 12, 40, 2.2)),
    keep(skin(MOUTH, 0.4, 0.3)),
  );
  mouth.position.set(0, 0.229, 0.952);
  mouth.rotation.z = Math.PI + 0.47;
  bob.add(mouth);

  const blushGeometry = keep(new THREE.SphereGeometry(0.199, 32, 22));
  for (const direction of [-1, 1]) {
    const blush = new THREE.Mesh(blushGeometry, blushMaterial);
    blush.scale.set(1, 0.52, 0.2);
    blush.position.set(0.5 * direction, 0.15, 0.73);
    bob.add(blush);
  }

  // ---- "P" badge on the belly ------------------------------------------
  // The plate is a patch of the same egg surface, floated a hair proud of the
  // shell, so it hugs the curve and can never be swallowed by the body.
  const PATCH_THETA = Math.PI / 2 + 0.55;
  const patch = new THREE.Mesh(
    keep(
      pear(
        new THREE.SphereGeometry(
          1,
          64,
          32,
          Math.PI / 2 - 0.27,
          0.54,
          PATCH_THETA - 0.23,
          0.46,
        ),
        0.1,
      ),
    ),
    whiteMaterial,
  );
  patch.scale.set(1.012, 1.174, 0.972);
  patch.position.y = BODY_Y;
  bob.add(patch);

  const patchY = Math.cos(PATCH_THETA);
  const patchTaper = 1 - 0.1 * patchY;
  const LETTER_Y = BODY_Y + patchY * 1.174;
  const LETTER_Z = Math.sin(PATCH_THETA) * 0.972 * patchTaper * 1.012 + 0.004;
  const LETTER_TILT = -(PATCH_THETA - Math.PI / 2);

  const letter = new THREE.Group();
  letter.position.set(0, LETTER_Y, LETTER_Z);
  letter.rotation.x = LETTER_TILT;
  bob.add(letter);

  // The "P": a chunky capsule stem with a ring for the bowl. The ring's left
  // side hides inside the stem, so it reads as a proper letter with a counter.
  const STEM_X = -0.069;
  const stem = new THREE.Mesh(
    keep(new THREE.CapsuleGeometry(0.034, 0.242, 8, 20)),
    badgeMaterial,
  );
  stem.position.set(STEM_X, 0, 0.108);
  stem.scale.z = 0.55;
  letter.add(stem);

  const bowl = new THREE.Mesh(
    keep(new THREE.TorusGeometry(0.09, 0.028, 16, 48)),
    badgeMaterial,
  );
  bowl.position.set(STEM_X + 0.088, 0.058, 0.108);
  bowl.scale.z = 0.55;
  letter.add(bowl);

  // ---- Mitten arms ------------------------------------------------------
  const arms: THREE.Group[] = [];
  const armGeometry = keep(new THREE.CapsuleGeometry(0.1, 0.125, 8, 24));
  const mittenGeometry = keep(new THREE.SphereGeometry(0.126, 32, 24));
  const armMaterial = keep(skin(0xfbe0ea, 0.42, 0.5));
  const pawMaterial = keep(skin(0xf098b8, 0.38, 0.7));

  for (const direction of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.95 * direction, -0.08, 0.08);
    shoulder.rotation.z = -0.34 * direction;

    const arm = new THREE.Mesh(armGeometry, armMaterial);
    arm.position.y = -0.13;
    shoulder.add(arm);

    const mitten = new THREE.Mesh(mittenGeometry, pawMaterial);
    mitten.position.y = -0.245;
    mitten.scale.set(1, 1.04, 0.92);
    shoulder.add(mitten);

    bob.add(shoulder);
    arms.push(shoulder);
  }

  // ---- Chubby legs and boots -------------------------------------------
  const legGeometry = keep(new THREE.CapsuleGeometry(0.17, 0.12, 8, 24));
  const bootGeometry = keep(new RoundedBoxGeometry(0.31, 0.34, 0.4, 5, 0.11));

  for (const direction of [-1, 1]) {
    const leg = new THREE.Mesh(legGeometry, limbMaterial);
    leg.position.set(0.44 * direction, -1.02, 0.03);
    bob.add(leg);

    const boot = new THREE.Mesh(bootGeometry, bootMaterial);
    boot.position.set(0.44 * direction, -1.26, 0.05);
    boot.rotation.y = 0.1 * direction;
    bob.add(boot);
  }

  // ---- Map pin with a hole ---------------------------------------------
  const pin = new THREE.Group();
  pin.position.set(0, 1.72, 0);
  bob.add(pin);

  const ring = new THREE.Mesh(
    keep(new THREE.TorusGeometry(0.15, 0.07, 20, 48)),
    hoodRimMaterial,
  );
  pin.add(ring);

  const pinTip = new THREE.Mesh(
    keep(new THREE.ConeGeometry(0.22, 0.42, 48)),
    hoodRimMaterial,
  );
  pinTip.position.y = -0.29;
  pinTip.rotation.x = Math.PI;
  pin.add(pinTip);

  // ---- Ground -----------------------------------------------------------
  const shadow = createBlobShadow(1.0, 0.2);
  shadow.position.y = -1.33;
  root.add(shadow);

  // ---- Animation --------------------------------------------------------
  let jump = -1;
  let currentMood = mood;
  // Each mood owns a pose weight, so switching steps crossfades the arms
  // instead of snapping them to a new angle on the next frame.
  const moodWeights: Record<MascotMood, number> = {
    hello: 0,
    wave: 0,
    save: 0,
    find: 0,
  };
  moodWeights[mood] = 1;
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
    const leanTarget = pointer.x * 0.16;
    lean += (leanTarget - lean) * Math.min(1, dt * 5);

    bob.rotation.y = lean;
    bob.rotation.z =
      Math.sin(idle * 1.15) * 0.02 + (jump >= 0 ? hop * 0.05 : 0);
    bob.position.y = Math.sin(idle * 1.55) * 0.05 + hop;

    const squash = 1 - hop * 0.11;
    shell.scale.set(
      BODY_SCALE.x / squash,
      BODY_SCALE.y * squash,
      BODY_SCALE.z / squash,
    );
    hoodGroup.scale.set(1.014 / squash, 1.168 * squash, 1.008 / squash);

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
    const eyelid = blinkFor > 0 ? 0.08 : squint;
    eyeGroups.forEach((eyeGroup) => {
      eyeGroup.scale.y = eyelid;
    });

    // Arms: the right one greets, waves, pats the badge or points the way.
    // Poses blend by weight, so tapping another step eases PARKY into the new
    // gesture instead of popping. The new mood takes about a fifth of a second.
    const blend = Math.min(1, dt * 5.5);
    (Object.keys(moodWeights) as MascotMood[]).forEach((name) => {
      const target = currentMood === name ? 1 : 0;
      moodWeights[name] += (target - moodWeights[name]) * blend;
    });

    const gesturing =
      moodWeights.wave +
      moodWeights.hello +
      moodWeights.save +
      moodWeights.find;
    const restWeight = Math.max(0, 1 - gesturing);

    pinDip += (moodWeights.save - pinDip) * Math.min(1, dt * 4);

    arms.forEach((shoulder, index) => {
      const isRight = index === 1;
      const base = 0.3 * (isRight ? 1 : -1);
      const restZ =
        base + Math.sin(idle * 1.5 + index) * 0.08 + Math.min(hop, 1) * 0.3;

      if (!isRight) {
        shoulder.rotation.z = restZ;
        shoulder.rotation.x = 0;
        return;
      }

      shoulder.rotation.z =
        restZ * restWeight +
        (2.0 + Math.sin(idle * 8.5) * 0.28) * moodWeights.wave +
        (2.05 + Math.sin(idle * 1.7) * 0.07) * moodWeights.hello +
        (0.72 + Math.sin(idle * 5.6) * 0.14) * moodWeights.save +
        1.16 * moodWeights.find;

      shoulder.rotation.x =
        -0.15 * moodWeights.wave -
        0.2 * moodWeights.hello -
        0.42 * moodWeights.save -
        0.7 * moodWeights.find;
    });

    pin.position.y =
      1.72 - pinDip * 0.16 + Math.sin(idle * 2.05) * 0.1 + hop * 0.25;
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
