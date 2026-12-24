import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { journey } from "@/lib/journey";
import { arcFor, curve } from "@/lib/path";
import { cableMaterial } from "@/scenes/materials";

/** The single continuous cable. Everything behind the packet stays lit. */
export function NetworkCable() {
  const { core, halo, coreMat, haloMat } = useMemo(() => {
    const segments = 1200;
    return {
      core: new THREE.TubeGeometry(curve, segments, 0.05, 8),
      halo: new THREE.TubeGeometry(curve, segments, 0.24, 10),
      coreMat: cableMaterial(false),
      haloMat: cableMaterial(true),
    };
  }, []);

  useFrame(({ clock }) => {
    const head = arcFor(journey.progress);
    // At the very start a pulse runs ahead of the packet, inviting a scroll.
    const invite = 1 - THREE.MathUtils.smoothstep(journey.progress, 0.004, 0.02);
    const beat = (clock.elapsedTime % 3) / 1.7;
    for (const m of [coreMat, haloMat]) {
      m.uniforms.uHead.value = head;
      m.uniforms.uTime.value = clock.elapsedTime;
      m.uniforms.uPing.value = head + beat * 0.075;
      m.uniforms.uInvite.value = invite * Math.max(0, Math.sin(Math.min(1, beat) * Math.PI));
    }
  });

  return (
    <>
      <mesh geometry={core} material={coreMat} frustumCulled={false} />
      <mesh geometry={halo} material={haloMat} frustumCulled={false} />
    </>
  );
}
