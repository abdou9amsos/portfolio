import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { journey } from "@/lib/journey";
import { arcFor, curve } from "@/lib/path";
import { glowTexture } from "@/scenes/materials";

/** The one data packet, sampled from the same curve and progress as the cable's lit part. */
export function DataPacket() {
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Sprite>(null);
  const map = useMemo(glowTexture, []);

  useFrame(({ clock }) => {
    if (!group.current || !halo.current) return;
    curve.getPointAt(arcFor(journey.progress), group.current.position);
    halo.current.scale.setScalar(1.5 + Math.sin(clock.elapsedTime * 3.2) * 0.14);
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshBasicMaterial color="#d8faff" toneMapped={false} />
      </mesh>
      <sprite ref={halo}>
        <spriteMaterial map={map} color="#00D9FF" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight color="#2fbfff" intensity={26} distance={13} decay={1.8} />
    </group>
  );
}
