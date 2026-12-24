import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { SHARE, journey } from "@/lib/journey";
import { TINTS } from "@/lib/path";

/** Two soft pools of light behind everything. Their colour drifts from scene to scene. */
export function Backdrop() {
  const { scene } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uBase: { value: TINTS[0].base.clone() },
          uA: { value: TINTS[0].a.clone() },
          uB: { value: TINTS[0].b.clone() },
          uTime: { value: 0 },
          uP: { value: 0 },
          uAspect: { value: 1.7 },
        },
        vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uBase, uA, uB; uniform float uTime, uP, uAspect; varying vec2 vP;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main() {
            vec2 p = vec2(vP.x * uAspect, vP.y);
            vec2 a = vec2(cos(uP * 5.0 + 0.4) * uAspect * 0.75, 0.55 + 0.2 * sin(uTime * 0.07));
            vec2 b = vec2(-cos(uP * 5.0 + 0.4) * uAspect * 0.8, -0.75 + 0.15 * cos(uTime * 0.06));
            float ga = exp(-dot(p - a, p - a) * 0.75);
            float gb = exp(-dot(p - b, p - b) * 0.9);
            vec3 c = uBase + uA * ga * 0.115 + uB * gb * 0.17;
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
            // A trace of noise stops the dark gradients from banding.
            gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
          }`,
      }),
    [],
  );

  useFrame(({ clock, size }) => {
    const at = THREE.MathUtils.clamp(journey.progress / SHARE, 0, TINTS.length - 1);
    const i = Math.min(TINTS.length - 2, Math.floor(at));
    const f = THREE.MathUtils.smoothstep(at - i, 0.55, 1);
    const u = material.uniforms;
    u.uBase.value.lerpColors(TINTS[i].base, TINTS[i + 1].base, f);
    u.uA.value.lerpColors(TINTS[i].a, TINTS[i + 1].a, f);
    u.uB.value.lerpColors(TINTS[i].b, TINTS[i + 1].b, f);
    u.uTime.value = clock.elapsedTime;
    u.uP.value = journey.progress;
    u.uAspect.value = size.width / size.height;
    (scene.fog as THREE.FogExp2 | null)?.color.copy(u.uBase.value);
  });

  return (
    <mesh material={material} frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
