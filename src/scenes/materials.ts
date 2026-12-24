import * as THREE from "three";

export const CYAN = new THREE.Color("#00D9FF");
export const ELECTRIC = new THREE.Color("#087BFF");
export const DEEP = new THREE.Color("#102B52");

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
const UV_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** Soft round glow for sprites. */
let glow: THREE.Texture | null = null;
export function glowTexture() {
  if (glow) return glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.18, "rgba(255,255,255,.55)");
  r.addColorStop(0.5, "rgba(255,255,255,.12)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return (glow = new THREE.CanvasTexture(c));
}

/** Cable: dark where the packet has not been, lit behind it, brightest right at the head. */
export const cableMaterial = (halo: boolean) =>
  new THREE.ShaderMaterial({
    ...additive,
    uniforms: { uHead: { value: 0 }, uTime: { value: 0 }, uHalo: { value: halo ? 1 : 0 }, uPing: { value: 0 }, uInvite: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vDepth;
      void main() {
        vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uHead, uTime, uHalo, uPing, uInvite;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vDepth;
      void main() {
        float behind = uHead - vUv.x;
        float lit = smoothstep(-0.0008, 0.0008, behind);
        float trail = lit * exp(-max(behind, 0.0) * 55.0);
        float flow = pow(0.5 + 0.5 * sin(vUv.x * 900.0 - uTime * 3.0), 10.0) * lit;
        float facing = clamp(dot(vN, vV), 0.0, 1.0);
        vec3 dark = vec3(0.05, 0.17, 0.33);
        vec3 on = mix(vec3(0.02, 0.42, 1.0), vec3(0.0, 0.85, 1.0), clamp(trail * 1.4 + flow * 0.5, 0.0, 1.0));
        vec3 col = mix(dark, on, lit);
        float a = uHalo > 0.5
          ? pow(facing, 2.5) * (lit * 0.2 + trail * 0.5)
          : mix(0.55, 0.75 + flow * 0.35 + trail, lit) * (0.45 + 0.55 * facing);
        float ping = exp(-pow((vUv.x - uPing) * 260.0, 2.0)) * uInvite;
        col = mix(col, vec3(0.5, 0.95, 1.0), ping);
        a = max(a, ping * (uHalo > 0.5 ? pow(facing, 2.0) * 0.55 : 1.0));
        a *= exp(-vDepth * 0.022);
        gl_FragColor = vec4(col, a);
      }`,
  });

/** Technical floor: fine rings and spokes fading out from the centre. */
export const floorMaterial = () =>
  new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { uOn: { value: 0 }, uTime: { value: 0 } },
    vertexShader: UV_VERT,
    fragmentShader: /* glsl */ `
      uniform float uOn, uTime; varying vec2 vUv;
      float line(float v, float w) { float d = abs(fract(v - 0.5) - 0.5) / fwidth(v); return 1.0 - smoothstep(0.0, w, d); }
      void main() {
        vec2 p = (vUv - 0.5) * 2.0; float r = length(p); float a = atan(p.y, p.x) / 6.28318;
        float rings = line(r * 11.0, 1.2);
        float seg = step(0.35, fract(a * 24.0 + floor(r * 11.0) * 0.37));
        float spokes = line(a * 36.0, 1.0) * step(0.18, r);
        float wave = exp(-pow((r - fract(uTime * 0.12)) * 9.0, 2.0));
        float v = rings * seg * 0.5 + spokes * 0.16;
        float fade = smoothstep(1.0, 0.15, r);
        gl_FragColor = vec4(mix(vec3(0.03, 0.3, 0.75), vec3(0.0, 0.8, 1.0), wave), v * fade * (0.22 + uOn * (0.4 + wave * 0.6)));
      }`,
  });

/** Vertical light beam on an open cylinder, bright at the bottom. */
export const beamMaterial = () =>
  new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { uOn: { value: 0 }, uTime: { value: 0 } },
    vertexShader: UV_VERT,
    fragmentShader: /* glsl */ `
      uniform float uOn, uTime; varying vec2 vUv;
      void main() {
        float streak = 0.6 + 0.4 * sin(vUv.x * 75.0) * sin(vUv.x * 31.0 + uTime * 0.4);
        float rise = 0.75 + 0.25 * sin(vUv.y * 22.0 - uTime * 2.5);
        gl_FragColor = vec4(0.0, 0.62, 1.0, pow(1.0 - vUv.y, 1.6) * streak * rise * uOn * 0.5);
      }`,
  });

/** Segmented energy ring drawn on a flat RingGeometry-sized plane. */
export const arcMaterial = (inner: number, segments: number, fill: number) =>
  new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { uOn: { value: 0 }, uInner: { value: inner }, uSeg: { value: segments }, uFill: { value: fill } },
    vertexShader: UV_VERT,
    fragmentShader: /* glsl */ `
      uniform float uOn, uInner, uSeg, uFill; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0; float r = length(p); float w = fwidth(r) * 1.5;
        float band = smoothstep(uInner - w, uInner + w, r) * (1.0 - smoothstep(1.0 - 2.0 * w, 1.0, r));
        float a = atan(p.y, p.x) / 6.28318 + 0.5; float s = fract(a * uSeg);
        float seg = smoothstep(0.0, 0.012, s) * (1.0 - smoothstep(uFill - 0.012, uFill, s));
        float k = band * seg;
        gl_FragColor = vec4(mix(vec3(0.03, 0.4, 1.0), vec3(0.1, 0.86, 1.0), s), k * (0.12 + uOn * 0.8));
      }`,
  });

/** Slow swirl at the heart of the portal. */
export const coreMaterial = () =>
  new THREE.ShaderMaterial({
    ...additive,
    uniforms: { uOn: { value: 0 }, uTime: { value: 0 }, uFlash: { value: 0 } },
    vertexShader: UV_VERT,
    fragmentShader: /* glsl */ `
      uniform float uOn, uTime, uFlash; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0; float r = length(p); float a = atan(p.y, p.x);
        float swirl = 0.5 + 0.5 * sin(a * 3.0 + log(r + 0.05) * 7.0 + uTime * 0.7);
        float rim = smoothstep(0.35, 1.0, r) * smoothstep(1.0, 0.94, r);
        float glow = exp(-r * r * 5.0);
        float v = rim * (0.12 + swirl * 0.22) + glow * (0.14 + uFlash * 0.9);
        gl_FragColor = vec4(0.02, 0.55, 1.0, v * uOn);
      }`,
  });
