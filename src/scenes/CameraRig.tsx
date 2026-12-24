import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SECTIONS, SHARE, departAt, inView, journey, overlay } from "@/lib/journey";
import { SCENE_POS, SERVER_POS, VIEWS, arcFor, curve } from "@/lib/path";

const eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3();
const lookA = new THREE.Vector3(), lookB = new THREE.Vector3();
const hub = new THREE.Vector3();
const packet = new THREE.Vector3();
const FOV = 45;

function view(i: number, back: number, eye: THREE.Vector3, look: THREE.Vector3) {
  const v = VIEWS[i];
  eye.set(v.eye[0], v.eye[1], v.eye[2] * back).add(SCENE_POS[i]);
  look.set(...v.look).add(SCENE_POS[i]);
}

/** Holds on each scene, flies along the cable to the next, and dives into a server when a project opens. */
export function CameraRig({ compact }: { compact: boolean }) {
  const { size } = useThree();
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const zoom = useRef({ k: 0, index: 0 });

  useEffect(() => {
    if (compact) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [compact]);

  // Priority -1: the camera moves before anything projects DOM positions from it.
  useFrame((state, dt) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    // Step back on narrower screens so a whole scene still fits.
    const back = THREE.MathUtils.clamp(1.78 / (size.width / size.height), 1, compact ? 1.45 : 1.7);
    const i = Math.min(SECTIONS.length - 1, Math.floor(journey.progress / SHARE));
    const p = journey.progress / SHARE - i;
    const start = compact ? 0.6 : departAt(i);
    let swing = 0;
    view(i, back, eyeA, lookA);
    if (i < SECTIONS.length - 1 && p > start) {
      const t = (p - start) / (1 - start);
      const e = THREE.MathUtils.smootherstep(t, 0, 1);
      swing = Math.sin(e * Math.PI);
      view(i + 1, back, eyeB, lookB);
      eyeA.lerp(eyeB, e);
      eyeA.y += swing * 1.2;
      lookA.lerp(lookB, e);
      // Keep the packet in view while travelling between scenes.
      curve.getPointAt(arcFor(journey.progress), packet);
      lookA.lerp(packet, swing * 0.7);
    }

    // Fly into the chosen server; back out again when its details close.
    const z = zoom.current;
    if (overlay.focus >= 0) z.index = overlay.focus;
    z.k = THREE.MathUtils.damp(z.k, overlay.focus >= 0 ? 1 : 0, 4.5, dt);
    overlay.zoom = z.k;
    if (z.k > 0.001) {
      const e = THREE.MathUtils.smoothstep(z.k, 0, 1);
      lookB.copy(SERVER_POS[z.index]).add(SCENE_POS[2]);
      eyeB.copy(lookB);
      eyeB.z += 4.4;
      eyeA.lerp(eyeB, e);
      lookA.lerp(lookB, e);
    }

    const m = pointer.current;
    m.sx = THREE.MathUtils.damp(m.sx, m.x, 3, dt);
    m.sy = THREE.MathUtils.damp(m.sy, m.y, 3, dt);
    camera.position.set(eyeA.x + m.sx * 0.28, eyeA.y - m.sy * 0.18, eyeA.z);
    camera.lookAt(lookA);
    // Lean into the flight and widen the lens a little, which reads as speed.
    if (swing > 0 && !compact) camera.rotateZ(-swing * 0.07);
    const fov = FOV + (compact ? 0 : swing * 11);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();

    if (overlay.hub && inView(1)) {
      hub.set(0, 0.45, 0).add(SCENE_POS[1]).project(camera);
      overlay.hub((hub.x * 0.5 + 0.5) * size.width, (0.5 - hub.y * 0.5) * size.height);
    }
  }, -1);
  return null;
}
