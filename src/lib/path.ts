import * as THREE from "three";
import { PORTAL_AT, SHARE, milestoneAt, projectAt } from "./journey";

export const SCENE_POS = [0, 1, 2, 3, 4].map((i) => new THREE.Vector3(i * 30, i * -2, i * -30));

const SPREAD = [-2, -1, 0, 1, 2];
export const SERVER_POS = SPREAD.map((n) => new THREE.Vector3(n * 3.2, -0.1, n * n * 0.28));
export const MILESTONE_POS = SPREAD.map((n, k) => new THREE.Vector3(n * 3.2, k % 2 ? 1.55 : 2.0, 0));

type Stop = [scene: number, x: number, y: number, z: number, progress: number];
const at = (scene: number, local: number) => (scene + local) * SHARE;

/** One cable through all five scenes. The last number is when the packet passes that point. */
const stops: Stop[] = [
  [0, -14, -1.2, -4, -0.05],
  [0, -6, -2.5, 0.5, 0],
  [0, 0.5, -2.7, 1, 0.06],
  [0, 7, -2, -1.5, 0.11],
  [0, 16, -3.4, -12, 0.155],
  [1, -6, -3.2, 3, 0.175],
  [1, 0, -2.2, 0, at(1, -0.02)],
  [1, 1.2, -2.4, -0.4, at(1, 0.6)],
  [1, 8, -3, -2, 0.345],
  [2, -12, -3.4, 0, 0.38],
  ...SERVER_POS.map((p, k): Stop => [2, p.x, -2.95 + (k % 2) * 0.25, p.z + 0.7, at(2, projectAt(k))]),
  [2, 12, -3.2, -3, 0.553],
  [3, -12, 0.6, 1, 0.58],
  ...MILESTONE_POS.map((p, k): Stop => [3, p.x, p.y, p.z, at(3, milestoneAt(k))]),
  [3, 12, 0.6, -4, 0.757],
  [4, -9, -3.5, 5, 0.795],
  [4, -3.4, -2.2, 3.4, at(4, PORTAL_AT * 0.55)],
  [4, 0, 0, 0, at(4, PORTAL_AT)],
  [4, 0, 0.3, -10, 1],
];

export const curve = new THREE.CatmullRomCurve3(
  stops.map(([s, x, y, z]) => SCENE_POS[s].clone().add(new THREE.Vector3(x, y, z))),
  false,
  "centripetal",
);
curve.arcLengthDivisions = 1200;

const lengths = curve.getLengths();
const arcAt = stops.map((_, i) => lengths[Math.round((i / (stops.length - 1)) * 1200)] / lengths[1200]);

/** Journey progress → arc-length position (0–1), shared by the packet and the cable's lit part. */
export function arcFor(progress: number) {
  let i = 1;
  while (i < stops.length - 1 && stops[i][4] < progress) i++;
  const a = stops[i - 1][4];
  const f = THREE.MathUtils.clamp((progress - a) / (stops[i][4] - a), 0, 1);
  return THREE.MathUtils.lerp(arcAt[i - 1], arcAt[i], f);
}

export const VIEWS: { eye: [number, number, number]; look: [number, number, number] }[] = [
  { eye: [0, 0.5, 10], look: [0, 0.4, 0] },
  { eye: [0, 0.9, 11.5], look: [0, 0.1, 0] },
  { eye: [0, 0.8, 12.8], look: [0, 0.35, 0] },
  { eye: [0, 0.3, 12.8], look: [0, 0, 0] },
  { eye: [0, 0, 11.2], look: [0, 0, 0] },
];

/** Background tint per scene: cool blue, teal, indigo, sea green, violet. */
export const TINTS = [
  { base: "#030817", a: "#0b3f96", b: "#07285c" },
  { base: "#030b18", a: "#066a86", b: "#0a2f73" },
  { base: "#05071b", a: "#3a35b8", b: "#0a3a86" },
  { base: "#030c18", a: "#07736f", b: "#0c3376" },
  { base: "#070619", a: "#5a34bd", b: "#0b46ad" },
].map((t) => ({ base: new THREE.Color(t.base), a: new THREE.Color(t.a), b: new THREE.Color(t.b) }));
