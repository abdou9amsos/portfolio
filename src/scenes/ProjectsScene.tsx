import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { inView, overlay, useActivation } from "@/lib/journey";
import { SERVER_POS } from "@/lib/path";
import { CYAN, ELECTRIC, beamMaterial } from "./materials";
import { SceneGroup } from "./SceneGroup";

const W = 2.65;
const H = 4.1;
const D = 0.75;
const outline = (() => {
  const x = W / 2 + 0.01, y = H / 2 + 0.01, c = 0.14;
  const pts = [[-x + c, y], [x - c, y], [x, y - c], [x, -y + c], [x - c, -y], [-x + c, -y], [-x, -y + c], [-x, y - c], [-x + c, y]];
  return new THREE.BufferGeometry().setFromPoints(pts.map(([a, b]) => new THREE.Vector3(a, b, D / 2 + 0.015)));
})();
const a = new THREE.Vector3();
const b = new THREE.Vector3();

/** One virtual server. Its DOM card is laid exactly over the projected front face every frame. */
function Server({ index, active, current }: { index: number; active: boolean; current: boolean }) {
  const group = useRef<THREE.Group>(null);
  const power = useRef(0);
  const push = useRef(0);
  const lead = useRef(0);
  const box = useRef({ w: 0, h: 0 });
  const { size } = useThree();
  const beam = useMemo(beamMaterial, []);
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0d2747", metalness: 0.65, roughness: 0.36, transparent: true }), []);
  const face = useMemo(() => new THREE.MeshBasicMaterial({ color: "#06162d", transparent: true }), []);
  const led = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), []);
  const edge = useMemo(() => new THREE.LineBasicMaterial({ transparent: true }), []);
  const frame = useMemo(() => new THREE.Line(outline, edge), [edge]);
  const home = SERVER_POS[index];

  // Hand the card back to the ordinary layout when the 3D view goes away, e.g. after a resize.
  useEffect(() => {
    const el = overlay.servers[index];
    return () => el?.removeAttribute("style");
  }, [index]);

  useFrame(({ camera, clock }, dt) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const p = (power.current = THREE.MathUtils.damp(power.current, active ? 1 : 0, 4, dt));
    const h = (push.current = THREE.MathUtils.damp(push.current, overlay.hovered === index ? 1 : 0, 7, dt));
    // Bright cyan belongs to the server in use; the others settle to blue.
    const c = (lead.current = THREE.MathUtils.damp(lead.current, current || overlay.hovered === index ? 1 : 0, 5, dt));
    led.color.lerpColors(ELECTRIC, CYAN, c);
    edge.color.lerpColors(ELECTRIC, CYAN, c);
    g.position.set(home.x, home.y - (1 - p) * 0.5 + Math.sin(t * 0.7 + index * 1.3) * 0.06 * p, home.z + h * 0.45);
    g.rotation.y = -home.x * 0.035;
    body.opacity = 0.18 + p * 0.82;
    face.opacity = 0.1 + p * 0.85;
    led.opacity = 0.2 + p * (0.7 + 0.3 * Math.sin(t * 3 + index));
    edge.opacity = 0.34 + p * 0.3 + c * 0.36;
    beam.uniforms.uOn.value = p * (0.8 + h * 0.6);
    beam.uniforms.uTime.value = t;

    const el = overlay.servers[index];
    if (!el || !inView(2)) return;
    g.updateWorldMatrix(true, false);
    a.set(-W / 2, H / 2, D / 2).applyMatrix4(g.matrixWorld).project(camera);
    b.set(W / 2, -H / 2, D / 2).applyMatrix4(g.matrixWorld).project(camera);
    const left = (a.x * 0.5 + 0.5) * size.width;
    const top = (0.5 - a.y * 0.5) * size.height;
    const shift = -(el.parentElement?.getBoundingClientRect().top ?? 0);
    el.style.transform = `translate3d(${left}px, ${top + shift}px, 0)`;
    // Resizing restyles the whole card, so skip changes too small to see.
    const w = (b.x * 0.5 + 0.5) * size.width - left;
    const tall = (0.5 - b.y * 0.5) * size.height - top;
    if (Math.abs(w - box.current.w) > 0.6 || Math.abs(tall - box.current.h) > 0.6) {
      box.current = { w, h: tall };
      el.style.width = `${w}px`;
      el.style.height = `${tall}px`;
    }
    // Cards step aside while the camera is inside a server.
    el.style.opacity = String(THREE.MathUtils.smoothstep(p, 0.35, 0.95) * (1 - THREE.MathUtils.smoothstep(overlay.zoom, 0.05, 0.45)));
  });

  return (
    <>
      <group ref={group}>
        <RoundedBox args={[W, H, D]} radius={0.09} smoothness={3} material={body} />
        <mesh position-z={D / 2 + 0.006} material={face}>
          <planeGeometry args={[W - 0.16, H - 0.16]} />
        </mesh>
        <primitive object={frame} />
        {[-1, 1].map((s) =>
          Array.from({ length: 9 }, (_, i) => (
            <mesh key={`${s}${i}`} position={[(s * W) / 2, 1.5 - i * 0.375, 0]} material={led}>
              <boxGeometry args={[0.025, 0.05, D * 0.55]} />
            </mesh>
          )),
        )}
        <mesh position={[0, H / 2 + 0.01, 0]} material={led}>
          <boxGeometry args={[W * 0.4, 0.035, D * 0.4]} />
        </mesh>
      </group>
      <mesh position={[home.x, -2.55, home.z]} material={beam}>
        <cylinderGeometry args={[0.95, 0.7, 0.8, 40, 1, true]} />
      </mesh>
      <mesh position={[home.x, -2.98, home.z]} rotation-x={Math.PI / 2} material={led}>
        <torusGeometry args={[0.85, 0.018, 8, 64]} />
      </mesh>
    </>
  );
}

export function ProjectsScene() {
  const { projects } = useActivation();
  return (
    <SceneGroup index={2} floor={{ y: -3.15, radius: 15 }} on={projects > 0}>
      {SERVER_POS.map((_, i) => (
        <Server key={i} index={i} active={i < projects} current={i === projects - 1} />
      ))}
    </SceneGroup>
  );
}
