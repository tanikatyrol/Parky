import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/**
 * Small shared harness around a three.js WebGL renderer.
 *
 * It owns the plumbing that every PARKY 3D scene needs — canvas sizing, the
 * animation loop, pointer tracking, drag deltas, reduced-motion detection and
 * teardown — so the scene modules only have to build geometry and animate.
 */

export type StagePointer = {
  /** Smoothed pointer position inside the canvas, -1..1 on both axes. */
  x: number;
  y: number;
  inside: boolean;
};

export type StageFrame = {
  /** Seconds since the previous frame, already clamped. */
  dt: number;
  /** Seconds since the scene started. */
  t: number;
  pointer: StagePointer;
  /** Pointer drag accumulated since the previous frame, in radians. */
  drag: { x: number; y: number };
  /** True when the visitor asked the OS to reduce motion. */
  reduced: boolean;
  /** True while the pointer is held down on the canvas. */
  dragging: boolean;
};

export type StageOptions = {
  fov?: number;
  position?: [number, number, number];
  lookAt?: [number, number, number];
  /** Populate the scene (lights, models) before the first frame. */
  setup?: (scene: THREE.Scene) => void;
  /** Called on a quick pointer down/up without a drag. */
  onTap?: () => void;
  /** Adds the soft studio environment map (glossy reflections). Default true. */
  environment?: boolean;
  onFrame: (frame: StageFrame) => void;
};

const DRAG_THRESHOLD = 6;
const TAP_DURATION = 400;

function disposeMaterial(material: THREE.Material) {
  const withMaps = material as THREE.Material & {
    map?: THREE.Texture | null;
    alphaMap?: THREE.Texture | null;
    gradientMap?: THREE.Texture | null;
    emissiveMap?: THREE.Texture | null;
  };

  for (const map of [
    withMaps.map,
    withMaps.alphaMap,
    withMaps.gradientMap,
    withMaps.emissiveMap,
  ]) {
    map?.dispose();
  }

  material.dispose();
}

export function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    mesh.geometry?.dispose();

    const material = mesh.material;
    if (Array.isArray(material)) material.forEach(disposeMaterial);
    else if (material) disposeMaterial(material);
  });
}

/** Starts a scene inside `container`. Returns a cleanup function (or null when WebGL is unavailable). */
export function runStage(
  container: HTMLElement,
  options: StageOptions,
): (() => void) | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!renderer.getContext()) throw new Error("No WebGL context");
  } catch {
    return null;
  }

  const scene = new THREE.Scene();

  // Soft studio reflections: this is what makes the toy materials read as
  // glossy plastic rather than flat colour.
  let environmentTarget: THREE.WebGLRenderTarget | null = null;
  let pmrem: THREE.PMREMGenerator | null = null;
  if (options.environment !== false) {
    pmrem = new THREE.PMREMGenerator(renderer);
    environmentTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = environmentTarget.texture;
    scene.environmentIntensity = 0.65;
  }

  const camera = new THREE.PerspectiveCamera(options.fov ?? 34, 1, 0.1, 100);
  camera.position.set(...(options.position ?? [0, 0.6, 6.4]));
  const target = new THREE.Vector3(...(options.lookAt ?? [0, 0, 0]));
  camera.lookAt(target);
  options.setup?.(scene);

  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.touchAction = "none";
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(canvas);

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;

  const pointer: StagePointer = { x: 0, y: 0, inside: false };
  const drag = { x: 0, y: 0 };
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let press: {
    x: number;
    y: number;
    time: number;
    moved: boolean;
  } | null = null;
  let lastX = 0;
  let lastY = 0;

  function resize() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function setPointer(event: PointerEvent) {
    const bounds = container.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const nx = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const ny = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;

    pointerTargetX = Math.max(-1, Math.min(1, nx));
    pointerTargetY = Math.max(-1, Math.min(1, ny));
    pointer.inside = true;
  }

  function onPointerDown(event: PointerEvent) {
    setPointer(event);
    press = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      moved: false,
    };
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    setPointer(event);
    if (!press) return;

    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;

    if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
      drag.x += dx * 0.008;
      drag.y += dy * 0.005;
    }

    if (
      Math.abs(event.clientX - press.x) > DRAG_THRESHOLD ||
      Math.abs(event.clientY - press.y) > DRAG_THRESHOLD
    ) {
      press.moved = true;
    }
  }

  function onPointerUp(event: PointerEvent) {
    if (press) {
      const quick = performance.now() - press.time < TAP_DURATION;
      if (!press.moved && quick) options.onTap?.();
      press = null;
    }
    canvas.releasePointerCapture?.(event.pointerId);
  }

  function onPointerLeave() {
    pointer.inside = false;
    pointerTargetX = 0;
    pointerTargetY = 0;
    press = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);

  const onMotionChange = (event: MediaQueryListEvent) => {
    reduced = event.matches;
  };
  motionQuery.addEventListener("change", onMotionChange);

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let visible = true;
  const intersection = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.05 },
  );
  intersection.observe(container);

  const clock = new THREE.Clock();
  let elapsed = 0;
  let raf = 0;
  let disposed = false;

  function frame() {
    if (disposed) return;
    raf = requestAnimationFrame(frame);

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    const ease = Math.min(1, dt * 7);
    pointer.x += (pointerTargetX - pointer.x) * ease;
    pointer.y += (pointerTargetY - pointer.y) * ease;

    if (!visible || document.hidden) {
      drag.x = 0;
      drag.y = 0;
      return;
    }

    options.onFrame({
      dt,
      t: elapsed,
      pointer,
      drag,
      reduced,
      dragging: Boolean(press?.moved),
    });

    drag.x = 0;
    drag.y = 0;

    renderer.render(scene, camera);
  }

  raf = requestAnimationFrame(frame);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    intersection.disconnect();
    motionQuery.removeEventListener("change", onMotionChange);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    disposeObject(scene);
    environmentTarget?.dispose();
    pmrem?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}

/** Soft round blob shadow used as a cheap stand-in for real shadow maps. */
export function createBlobShadow(radius: number, opacity = 0.22): THREE.Mesh {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, "rgba(41, 37, 43, 0.9)");
    gradient.addColorStop(0.55, "rgba(41, 37, 43, 0.35)");
    gradient.addColorStop(1, "rgba(41, 37, 43, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const geometry = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;

  return mesh;
}

/** Standard three-point-ish lighting tuned for the pink PARKY palette. */
export function addStudioLights(
  scene: THREE.Scene,
  options: { key?: number } = {},
) {
  const key = options.key ?? 2.1;

  const hemisphere = new THREE.HemisphereLight(0xffffff, 0xffc9dd, 0.85);
  scene.add(hemisphere);

  const keyLight = new THREE.DirectionalLight(0xffffff, key * 0.85);
  keyLight.position.set(3.4, 5.6, 4.2);
  scene.add(keyLight);

  const fill = new THREE.DirectionalLight(0xffd9e1, 0.75);
  fill.position.set(-4.2, 1.6, 2.4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xf45b91, 1.05);
  rim.position.set(-2.5, 2.4, -4.5);
  scene.add(rim);
}
