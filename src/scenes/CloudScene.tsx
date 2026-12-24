import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SceneGroup } from "./SceneGroup";

/** Wispy puff: many overlapping soft blobs, so the edges look torn rather than round. */
function puffTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.pow(Math.random(), 0.7) * S * 0.36;
    const r = S * (0.02 + Math.pow(Math.random(), 1.8) * 0.12);
    const x = S / 2 + Math.cos(a) * d;
    const y = S / 2 + Math.sin(a) * d * 0.8;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(255,255,255,${0.08 + Math.random() * 0.2})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
  }
  return new THREE.CanvasTexture(c);
}

/** Procedural cloud: billboards lit per puff from the upper right, forming on load. */
export function CloudScene({ compact }: { compact: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = compact ? 40 : 110;

  const [geometry, material] = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("uv", plane.getAttribute("uv"));

    const puffs = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const x = 1.2 + Math.cos(a) * r * 9.5;
      const top = Math.max(0.3, 1 - Math.abs(x - 1.4) / 10);
      return { x, y: -2.6 + Math.random() * 6.6 * top, z: -4 - Math.random() * 6, s: 2 + Math.random() * 3.2 };
    }).sort((p, q) => p.z - q.z);

    const offset = new Float32Array(count * 4);
    const tone = new Float32Array(count * 3);
    puffs.forEach((p, i) => {
      offset.set([p.x, p.y, p.z, p.s], i * 4);
      // Puffs on the text side stay deep blue, so the name reads clearly wherever they land.
      const light = THREE.MathUtils.clamp((p.y + 2.4) / 6 + (p.x - 1) * 0.035 + (Math.random() - 0.5) * 0.3, 0, 1) * THREE.MathUtils.smoothstep(p.x, -0.5, 4);
      tone.set([light, Math.random() * Math.PI * 2, Math.random()], i * 3);
    });
    g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offset, 4));
    g.setAttribute("aTone", new THREE.InstancedBufferAttribute(tone, 3));
    g.instanceCount = count;

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uMap: { value: puffTexture() }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec4 aOffset; attribute vec3 aTone; uniform float uTime;
        varying vec2 vUv; varying float vLight; varying float vForm; varying vec2 vLocal;
        void main() {
          vUv = uv; vLight = aTone.x; vLocal = position.xy;
          vForm = smoothstep(0.0, 1.0, (uTime - 0.3 - aTone.z * 1.3) / 2.0);
          float a = aTone.y + uTime * 0.012 * (aTone.z - 0.5);
          vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * position.xy * aOffset.w * (0.55 + 0.45 * vForm);
          vec3 c = aOffset.xyz; c.x += (1.0 - vForm) * (c.x - 2.0) * 0.6 + sin(uTime * 0.06 + aTone.y) * 0.25;
          vec4 mv = modelViewMatrix * vec4(c, 1.0); mv.xy += q; vLocal = q / aOffset.w;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; varying vec2 vUv; varying float vLight; varying float vForm; varying vec2 vLocal;
        void main() {
          float a = texture2D(uMap, vUv).a;
          float l = clamp(vLight + vLocal.y * 0.7 + vLocal.x * 0.3, 0.0, 1.0);
          vec3 c = mix(vec3(0.02, 0.07, 0.16), vec3(0.05, 0.27, 0.58), smoothstep(0.1, 0.62, l));
          c = mix(c, vec3(0.36, 0.76, 1.0), smoothstep(0.6, 1.0, l) * 0.85);
          gl_FragColor = vec4(c, smoothstep(0.02, 0.85, a) * vForm * 0.75);
        }`,
    });
    return [g, m] as const;
  }, [count]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <SceneGroup index={0}>
      {/* On phones the cloud sits lower, behind the photo rather than the paragraph. */}
      <mesh position-y={compact ? -4.4 : 0} ref={mesh as never} geometry={geometry} material={material} frustumCulled={false} />
    </SceneGroup>
  );
}
