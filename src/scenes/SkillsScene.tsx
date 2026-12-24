import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useActivation } from "@/lib/journey";
import { SCENE_POS } from "@/lib/path";
import { beamMaterial, glowTexture } from "./materials";
import { SceneGroup } from "./SceneGroup";

const RINGS = [
  { r: 1.75, y: -1.72 },
  { r: 2.45, y: -2.12 },
  { r: 3.1, y: -2.5 },
];

const LAMP = SCENE_POS[1].clone().add(new THREE.Vector3(0, 0.5, 1));

/** Central hub: a stepped pedestal, a light column and a slowly turning network core. */
export function SkillsScene() {
  const { hub } = useActivation();
  const core = useRef<THREE.Group>(null);
  const shell = useRef<THREE.LineSegments>(null);
  const beam = useMemo(beamMaterial, []);
  const map = useMemo(glowTexture, []);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#00D9FF", transparent: true, toneMapped: false }), []);
  const nodeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#9beeff", transparent: true, toneMapped: false }), []);
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: "#22c4ff", transparent: true }), []);
  const glow = useRef<THREE.SpriteMaterial>(null);
  const power = useRef(0);
  const wave = useRef<THREE.Mesh>(null);
  const waveMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#00D9FF", transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  const boom = useRef(9);
  const was = useRef(hub);
  const { ico, edges, nodes } = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(1.05, 1);
    const pos = ico.getAttribute("position");
    const seen = new Map<string, THREE.Vector3>();
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      seen.set(v.toArray().map((n) => n.toFixed(2)).join(), v);
    }
    return { ico, edges: new THREE.EdgesGeometry(ico, 1), nodes: [...seen.values()] };
  }, []);

  useFrame(({ clock }, dt) => {
    const p = (power.current = THREE.MathUtils.damp(power.current, hub ? 1 : 0, 3, dt));
    const t = clock.elapsedTime;
    // The packet docks: one ring of light runs out over the pedestal.
    if (hub && !was.current) boom.current = 0;
    was.current = hub;
    boom.current += dt;
    if (wave.current) {
      const k = Math.min(1, boom.current / 1.5);
      wave.current.visible = k < 1;
      wave.current.scale.setScalar(1 + (1 - Math.pow(1 - k, 3)) * 7);
      waveMat.opacity = (1 - k) * 0.7;
    }
    beam.uniforms.uOn.value = p;
    beam.uniforms.uTime.value = t;
    ringMat.opacity = 0.14 + p * 0.8;
    nodeMat.opacity = 0.25 + p * 0.75;
    lineMat.opacity = 0.15 + p * 0.55;
    if (glow.current) glow.current.opacity = p * 0.5;
    if (core.current) {
      core.current.rotation.set(Math.sin(t * 0.2) * 0.25, t * 0.22, 0);
      core.current.position.y = 0.45 + Math.sin(t * 0.7) * 0.07;
    }
  });

  return (
    <>
    <SceneGroup index={1} floor={{ y: -2.75, radius: 13 }} on={hub}>
      {RINGS.map(({ r, y }) => (
        <group key={r} position-y={y}>
          <mesh>
            <cylinderGeometry args={[r, r * 1.04, 0.34, 72]} />
            <meshStandardMaterial color="#0b2140" metalness={0.75} roughness={0.34} />
          </mesh>
          <mesh position-y={0.175} rotation-x={Math.PI / 2} material={ringMat}>
            <torusGeometry args={[r * 0.985, 0.018, 8, 120]} />
          </mesh>
        </group>
      ))}
      <mesh ref={wave} position-y={-2.3} rotation-x={Math.PI / 2} material={waveMat} visible={false}>
        <torusGeometry args={[1, 0.012, 6, 120]} />
      </mesh>
      <mesh position-y={0.1} material={beam}>
        <cylinderGeometry args={[1.5, 1.5, 3.3, 64, 1, true]} />
      </mesh>
      <group ref={core}>
        <lineSegments ref={shell} geometry={edges} material={lineMat} />
        <mesh geometry={ico} scale={0.97}>
          <meshStandardMaterial color="#0a2a55" metalness={0.4} roughness={0.25} transparent opacity={0.45} />
        </mesh>
        {nodes.map((n, i) => (
          <mesh key={i} position={n} material={nodeMat}>
            <sphereGeometry args={[0.04, 10, 10]} />
          </mesh>
        ))}
        <sprite scale={3.6}>
          <spriteMaterial ref={glow} map={map} color="#0a8bff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
    </SceneGroup>
    {/* Outside the group: hiding a light with its scene would force every material to be rebuilt. */}
    <pointLight position={LAMP} color="#1fa8ff" intensity={hub ? 22 : 3} distance={9} />
    </>
  );
}
