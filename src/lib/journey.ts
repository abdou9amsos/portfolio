import { useSyncExternalStore } from "react";
import { milestones } from "@/data/experience";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";

/**
 * The journey is one number, 0 → 1. Each section owns a fifth of it.
 * GSAP writes `journey.progress`; the cable, packet, camera, lights and
 * activations all read it.
 */
export type SectionId = "profile" | "skills" | "projects" | "experience" | "contact";

/** `vh` is the scroll length in pinned mode; `land` is where the nav link stops (local 0–1). */
export const SECTIONS: { id: SectionId; nav: string; vh: number; land: number }[] = [
  { id: "profile", nav: "Home", vh: 140, land: 0 },
  { id: "skills", nav: "Skills", vh: 230, land: 0.58 },
  { id: "projects", nav: "Projects", vh: 280, land: 0.56 },
  { id: "experience", nav: "Experience", vh: 280, land: 0.08 },
  { id: "contact", nav: "Contact", vh: 170, land: 1 },
];
export const SHARE = 1 / SECTIONS.length;

/** Scroll length of the flight between two scenes. */
const TRAVEL_VH = 70;
/** Local progress at which the camera leaves a scene. */
export const departAt = (i: number) => (i === SECTIONS.length - 1 ? 1 : 1 - TRAVEL_VH / SECTIONS[i].vh);
/** How far the flight out of scene `i` has got, 0–1. */
export const flight = (i: number) => {
  if (i < 0 || i >= SECTIONS.length - 1) return 0;
  return Math.min(1, Math.max(0, (localProgress(i) - departAt(i)) / (1 - departAt(i))));
};

export const SKILL_COUNT = skillGroups.reduce((n, g) => n + g.skills.length, 0);
export const HUB_AT = -0.1;
export const skillAt = (k: number) => 0.03 + (k * 0.45) / (SKILL_COUNT - 1);
export const projectAt = (k: number) => -0.04 + k * 0.13;
export const milestoneAt = (k: number) => -0.04 + k * 0.15;
export const PORTAL_AT = 0.2;

export const journey = { progress: 0 };

/** "pinned" = cinematic desktop. "flow" = ordinary page (mobile, tablet, no WebGL, no JS). "still" = flow without motion. */
export type Mode = "flow" | "pinned" | "still";

export type Activation = {
  mode: Mode;
  section: number;
  hub: boolean;
  skills: number;
  projects: number;
  milestones: number;
  portal: boolean;
};

const everything = {
  hub: true,
  skills: SKILL_COUNT,
  projects: projects.length,
  milestones: milestones.length,
  portal: true,
};
const initial: Activation = { mode: "flow", section: 0, ...everything };
let state = initial;
const listeners = new Set<() => void>();

const reached = (count: number, at: (k: number) => number, p: number) => {
  let n = 0;
  while (n < count && p >= at(n)) n++;
  return n;
};
export const localProgress = (i: number, progress = journey.progress) => (progress - i * SHARE) / SHARE;

/** Whether a scene's stage is showing at all, so its DOM overlay needs positioning. */
export const inView = (i: number) => (i === 0 || flight(i - 1) > 0.4) && flight(i) < 0.5;

function compute(mode: Mode): Activation {
  const section = Math.min(SECTIONS.length - 1, Math.floor((journey.progress + SHARE * 0.2) / SHARE));
  if (mode !== "pinned") return { mode, section, ...everything };
  return {
    mode,
    section,
    hub: localProgress(1) >= HUB_AT,
    skills: reached(SKILL_COUNT, skillAt, localProgress(1)),
    projects: reached(projects.length, projectAt, localProgress(2)),
    milestones: reached(milestones.length, milestoneAt, localProgress(3)),
    portal: localProgress(4) >= PORTAL_AT,
  };
}

/** Recompute discrete activations; React only re-renders when one changes. */
export function syncActivation(mode: Mode = state.mode) {
  const next = compute(mode);
  if ((Object.keys(next) as (keyof Activation)[]).some((k) => next[k] !== state[k])) {
    state = next;
    listeners.forEach((l) => l());
  }
}
export const getActivation = () => state;
export const useActivation = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => initial,
  );

/** Set by ScrollController, used by the nav, buttons and focus handling. */
export const scroller: { to: (id: SectionId) => void } = { to: () => {} };

/** Bridges between the 3D scene and DOM elements placed on top of it. */
export const overlay = {
  servers: [] as (HTMLElement | null)[],
  milestones: [] as (HTMLElement | null)[],
  hub: null as null | ((x: number, y: number) => void),
  hovered: -1,
  /** Project whose server the camera has flown into, or -1. */
  focus: -1,
  /** 0–1, how far that fly-in has got. Written by the camera. */
  zoom: 0,
  /** Milestone shown in the panel (-1 before the first), and the panel that points back at it. */
  current: -1,
  panel: null as HTMLElement | null,
  /** Set to true to shoot the packet through the contact portal. */
  fire: false,
};
