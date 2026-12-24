import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { SHARE, flight, journey } from "@/lib/journey";
import { SCENE_POS, VIEWS } from "@/lib/path";

const PER_FLIGHT = 460;

/** Light rushing past the camera on its way to the next scene, and only then. */
export function Streaks() {
  const [geometry, material] = useMemo(() => {
    const total = PER_FLIGHT * 4;
    const pos = new Float32Array(total * 6);
    const seed = new Float32Array(total * 2);
    const end = new Float32Array(total * 2);
    const p = new THREE.Vector3(), t = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const from = new THREE.Vector3(), to = new THREE.Vector3();
    for (let n = 0; n < total; n++) {
      const s = Math.floor(n / PER_FLIGHT);
      from.set(...VIEWS[s].eye).add(SCENE_POS[s]);
      to.set(...VIEWS[s + 1].eye).add(SCENE_POS[s + 1]);
      // Parallel to the flight, so perspective makes them all rush out of one point.
      t.subVectors(to, from).normalize();
      p.lerpVectors(from, to, 0.05 + Math.random() * 1.15);
      side.crossVectors(t, up).normalize();
      const angle = Math.random() * Math.PI * 2;
      const r = 2.2 + Math.pow(Math.random(), 0.8) * 9;
      p.addScaledVector(side, Math.cos(angle) * r).addScaledVector(up, Math.sin(angle) * r * 0.7);
      const len = 3 + Math.random() * 7;
      p.toArray(pos, n * 6);
      p.addScaledVector(t, len).toArray(pos, n * 6 + 3);
      seed[n * 2] = seed[n * 2 + 1] = Math.random();
      end[n * 2 + 1] = 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aEnd", new THREE.BufferAttribute(end, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uOn: { value: 0 }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute float aSeed, aEnd; varying float vEnd, vSeed, vNear;
        void main() {
          vEnd = aEnd; vSeed = aSeed; vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNear = smoothstep(0.6, 3.0, -mv.z) * exp(mv.z * 0.035);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOn, uTime; varying float vEnd, vSeed, vNear;
        void main() {
          float run = fract(vEnd * 0.7 - uTime * (0.5 + vSeed) + vSeed * 9.0);
          vec3 c = mix(vec3(0.05, 0.4, 1.0), vec3(0.45, 0.93, 1.0), run);
          gl_FragColor = vec4(c, pow(run, 1.5) * uOn * vNear * (0.7 + vSeed * 0.6));
        }`,
    });
    return [g, m] as const;
  }, []);

  useFrame(({ clock }) => {
    const i = Math.min(3, Math.floor(journey.progress / SHARE));
    const f = flight(i);
    material.uniforms.uOn.value = Math.pow(Math.sin(Math.min(1, f / 0.86) * Math.PI), 1.3) * 0.9;
    material.uniforms.uTime.value = clock.elapsedTime;
    material.visible = f > 0.01 && f < 0.99;
  });
  return <lineSegments geometry={geometry} material={material} frustumCulled={false} />;
}
