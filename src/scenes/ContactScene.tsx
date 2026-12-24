import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { localProgress, overlay, useActivation } from "@/lib/journey";
import { arcMaterial, coreMaterial, glowTexture } from "./materials";
import { SceneGroup } from "./SceneGroup";

/** radius, inner edge (0–1), segments, filled share, spin, depth */
const RINGS = [
  { r: 7.3, inner: 0.965, seg: 3, fill: 0.8, spin: 0.09, z: 0.4 },
  { r: 6.85, inner: 0.985, seg: 1, fill: 1, spin: 0, z: 0.2 },
  { r: 6.7, inner: 0.94, seg: 14, fill: 0.62, spin: -0.06, z: 0 },
  { r: 6.2, inner: 0.985, seg: 5, fill: 0.7, spin: 0.16, z: -0.4 },
  { r: 9, inner: 0.985, seg: 7, fill: 0.55, spin: -0.12, z: -2.5 },
  { r: 11.6, inner: 0.985, seg: 4, fill: 0.75, spin: 0.1, z: -5 },
];

/** Circular gateway: rings light up as the packet approaches, then flash as it enters. */
export function ContactScene() {
  const { portal } = useActivation();
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(() => RINGS.map((r) => arcMaterial(r.inner, r.seg, r.fill)), []);
  const core = useMemo(coreMaterial, []);
  const flash = useRef(0);
  const was = useRef(portal);
  const shot = useRef<THREE.Group>(null);
  const flying = useRef(9);
  const map = useMemo(glowTexture, []);
  const tail = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#00D9FF", transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }),
    [],
  );

  useFrame(({ clock }, dt) => {
    const p = localProgress(4);
    if (portal && !was.current) flash.current = 1;
    was.current = portal;
    // "Send Message": the packet leaves the form and shoots through the gateway.
    if (overlay.fire) {
      overlay.fire = false;
      flying.current = 0;
    }
    if (shot.current) {
      const before = flying.current;
      flying.current += dt;
      const k = Math.min(1, flying.current / 0.95);
      const e = k * k;
      shot.current.visible = k < 1;
      shot.current.position.set(THREE.MathUtils.lerp(1.6, 0, Math.min(1, e * 2)), THREE.MathUtils.lerp(-2.4, 0, Math.min(1, e * 2)), THREE.MathUtils.lerp(6, -22, e));
      if (before < 0.45 && flying.current >= 0.45) flash.current = 1.4;
    }
    flash.current = THREE.MathUtils.damp(flash.current, 0, 1.8, dt);
    RINGS.forEach((r, i) => {
      const on = THREE.MathUtils.smoothstep(p, -0.1 + i * 0.07, 0.08 + i * 0.07);
      mats[i].uniforms.uOn.value = on * (1 + flash.current * 0.5);
      const m = refs.current[i];
      if (m) m.rotation.z += dt * r.spin * (0.25 + on + flash.current * 4);
    });
    core.uniforms.uOn.value = THREE.MathUtils.smoothstep(p, 0, 0.45);
    core.uniforms.uTime.value = clock.elapsedTime;
    core.uniforms.uFlash.value = flash.current;
  });

  return (
    <SceneGroup index={4} floor={{ y: -4.6, radius: 14 }} on={portal}>
      {RINGS.map((r, i) => (
        <mesh key={i} ref={(m) => void (refs.current[i] = m)} position-z={r.z} material={mats[i]}>
          <planeGeometry args={[r.r * 2, r.r * 2]} />
        </mesh>
      ))}
      <group ref={shot} visible={false}>
        <mesh>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshBasicMaterial color="#e2fbff" toneMapped={false} />
        </mesh>
        <sprite scale={2.6}>
          <spriteMaterial map={map} color="#00D9FF" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <mesh position-z={2.2} rotation-x={Math.PI / 2} material={tail}>
          <coneGeometry args={[0.09, 4.4, 12, 1, true]} />
        </mesh>
      </group>
      <mesh position-z={-1} material={core}>
        <planeGeometry args={[13.6, 13.6]} />
      </mesh>
    </SceneGroup>
  );
}
