import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { localProgress } from "@/lib/journey";
import { SCENE_POS } from "@/lib/path";
import { floorMaterial } from "./materials";

/** Places a scene on the route and only renders it while the traveller is close. */
export function SceneGroup({
  index,
  floor,
  on = false,
  children,
}: {
  index: number;
  floor?: { y: number; radius: number };
  on?: boolean;
  children?: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const material = useMemo(floorMaterial, []);
  useFrame(({ clock }, dt) => {
    const p = localProgress(index);
    if (group.current) group.current.visible = p > -0.75 && p < 1.3;
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uOn.value = THREE.MathUtils.damp(material.uniforms.uOn.value, on ? 1 : 0, 2.5, dt);
  });
  return (
    <group ref={group} position={SCENE_POS[index]}>
      {floor && (
        <mesh rotation-x={-Math.PI / 2} position-y={floor.y} material={material}>
          <circleGeometry args={[floor.radius, 96]} />
        </mesh>
      )}
      {children}
    </group>
  );
}
