"use client";

import { MotionConfig } from "framer-motion";
import dynamic from "next/dynamic";
import { Component, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { ROOMY, STILL } from "@/lib/boot";
import type { Mode } from "@/lib/journey";
import { ContactSection } from "@/sections/ContactSection";
import { ExperienceSection } from "@/sections/ExperienceSection";
import { ProfileSection } from "@/sections/ProfileSection";
import { ProjectsSection } from "@/sections/ProjectsSection";
import { SkillsSection } from "@/sections/SkillsSection";
import { Navigation } from "./Navigation";
import { Reveal } from "./Reveal";
import { ScrollController } from "./ScrollController";

const World = dynamic(() => import("@/scenes/World"), { ssr: false });

/** If 3D fails for any reason, the page drops to the ordinary layout with all content. */
class WorldBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export function Experience() {
  // The boot script has already chosen the layout; nothing rendered here depends on it, so hydration still matches.
  const [mode, setMode] = useState<Mode>(() => (typeof document === "undefined" ? "flow" : (document.documentElement.dataset.mode as Mode)));
  const [world, setWorld] = useState(false);

  // The styles read the layout from <html>.
  useLayoutEffect(() => {
    document.documentElement.dataset.mode = mode;
  }, [mode]);

  useEffect(() => {
    const still = matchMedia(STILL);
    const roomy = matchMedia(ROOMY);
    const webgl = hasWebGL();
    const pick = () => {
      setMode(still.matches ? "still" : roomy.matches && webgl ? "pinned" : "flow");
      setWorld(webgl && !still.matches);
    };
    pick();
    still.addEventListener("change", pick);
    roomy.addEventListener("change", pick);
    return () => {
      still.removeEventListener("change", pick);
      roomy.removeEventListener("change", pick);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <a href="#main" className="skip">Skip to content</a>
        <div className="world" aria-hidden>
          {world && (
            <WorldBoundary
              onFail={() => {
                setWorld(false);
                setMode("flow");
              }}
            >
              <World key={mode} compact={mode !== "pinned"} />
            </WorldBoundary>
          )}
        </div>
        <Navigation />
        <main id="main">
          <div className="rail" aria-hidden><i /><b /></div>
          <ProfileSection />
          <SkillsSection />
          <ProjectsSection />
          <ExperienceSection />
          <ContactSection />
        </main>
        <ScrollController mode={mode} />
        <Reveal mode={mode} />
      </div>
    </MotionConfig>
  );
}
