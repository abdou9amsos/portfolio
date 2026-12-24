import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { SCENE_POS } from "@/lib/path";

/** Restrained dust along the whole route. Near the hero it gathers from a wide scatter on load. */
export function Particles({ count }: { count: number }) {
  const [geometry, material] = useMemo(() => {
    const to = new Float32Array(count * 3);
    const from = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 4;
      const s = Math.min(3, Math.floor(t));
      v.lerpVectors(SCENE_POS[s], SCENE_POS[s + 1], t - s);
      v.x += (Math.random() - 0.5) * 34;
      v.y += (Math.random() - 0.4) * 13;
      v.z += (Math.random() - 0.5) * 26;
      v.toArray(to, i * 3);
      from[i * 3] = v.x + (Math.random() - 0.5) * 22;
      from[i * 3 + 1] = v.y + (Math.random() - 0.5) * 18;
      from[i * 3 + 2] = v.z + (Math.random() - 0.5) * 14;
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(to, 3));
    g.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uDpr: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec3 aFrom; attribute float aSeed; uniform float uTime, uDpr; varying float vA;
        void main() {
          float k = 1.0 - pow(1.0 - clamp(uTime / 3.2, 0.0, 1.0), 3.0);
          vec3 p = mix(aFrom, position, k);
          p += vec3(sin(uTime * 0.13 + aSeed * 40.0), cos(uTime * 0.1 + aSeed * 70.0), 0.0) * 0.35;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z;
          vA = (0.2 + aSeed * 0.6) * smoothstep(1.0, 4.0, d) * exp(-d * 0.035) * k;
          gl_PointSize = clamp((14.0 + aSeed * 26.0) / d, 1.0, 5.0) * uDpr;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(0.25, 0.72, 1.0, vA * smoothstep(1.0, 0.1, r)); }`,
    });
    return [g, m] as const;
  }, [count]);

  useFrame(({ clock, gl }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uDpr.value = gl.getPixelRatio();
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
