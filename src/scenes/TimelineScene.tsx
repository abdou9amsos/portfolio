import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { inView, overlay, useActivation } from "@/lib/journey";
import { MILESTONE_POS, SCENE_POS } from "@/lib/path";
import { CYAN, ELECTRIC, glowTexture } from "./materials";
import { SceneGroup } from "./SceneGroup";

const v = new THREE.Vector3();

/** A ring threaded by the cable. Its DOM label follows the projected position. */
function Milestone({ index, active }: { index: number; active: boolean }) {
  const { size } = useThree();
  const power = useRef(0);
  const ring = useRef<THREE.Group>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const map = useMemo(glowTexture, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }), []);
  const pos = MILESTONE_POS[index];
  const lead = useRef(0);

  useFrame(({ camera, clock }, dt) => {
    const p = (power.current = THREE.MathUtils.damp(power.current, active ? 1 : 0, 5, dt));
    // The milestone being read is larger and cyan; the ones already passed settle to blue.
    const c = (lead.current = THREE.MathUtils.damp(lead.current, overlay.current === index ? 1 : 0, 6, dt));
    mat.color.lerpColors(ELECTRIC, CYAN, c);
    mat.opacity = 0.22 + Math.max(p, c) * 0.78;
    if (halo.current) halo.current.opacity = Math.max(p * 0.25, c * 0.7);
    if (ring.current) {
      ring.current.scale.setScalar(0.72 + p * 0.13 + c * 0.6);
      ring.current.rotation.z = clock.elapsedTime * 0.3;
    }
    const el = overlay.milestones[index];
    if (!el || !inView(3)) return;
    v.copy(pos).add(SCENE_POS[3]);
    v.y -= 0.58 + c * 0.34;
    v.project(camera);
    const shift = -(el.parentElement?.getBoundingClientRect().top ?? 0);
    el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * size.width}px, ${(0.5 - v.y * 0.5) * size.height + shift}px, 0) translateX(-50%)`;
    if (overlay.panel && overlay.current === index) {
      const x = Math.round((v.x * 0.5 + 0.5) * size.width - overlay.panel.offsetLeft + overlay.panel.offsetWidth / 2);
      if (overlay.panel.dataset.beam !== String(x)) {
        overlay.panel.dataset.beam = String(x);
        overlay.panel.style.setProperty("--beam", `${x}px`);
      }
    }
  });

  return (
    <group position={pos}>
      <group rotation-y={0.55}>
        <group ref={ring}>
          <mesh material={mat}>
            <torusGeometry args={[0.42, 0.028, 10, 72]} />
          </mesh>
          <mesh material={mat}>
            <torusGeometry args={[0.54, 0.012, 8, 40, Math.PI * 1.35]} />
          </mesh>
        </group>
      </group>
      <mesh material={mat}>
        <sphereGeometry args={[0.1, 20, 20]} />
      </mesh>
      <sprite scale={2.1}>
        <spriteMaterial ref={halo} map={map} color="#0a9dff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

export function TimelineScene({ compact }: { compact: boolean }) {
  const { milestones } = useActivation();
  return (
    <SceneGroup index={3} floor={{ y: -3.4, radius: 16 }} on={milestones > 0}>
      {!compact && MILESTONE_POS.map((_, i) => <Milestone key={i} index={i} active={i < milestones} />)}
    </SceneGroup>
  );
}
