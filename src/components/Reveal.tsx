"use client";

import { useEffect } from "react";
import type { Mode } from "@/lib/journey";

/** Phones and tablets: marks each `.reveal` element the first time it scrolls into view. CSS does the rest. */
export function Reveal({ mode }: { mode: Mode }) {
  useEffect(() => {
    if (mode !== "flow") return;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.seen = "";
          seen.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -14% 0px", threshold: 0.12 },
    );
    // Project screens keep running only while they are on show.
    const live = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute("data-play", e.isIntersecting)));
    document.querySelectorAll<HTMLElement>("#main .reveal").forEach((el) => {
      // After a refresh further down, what is already on screen stays as it is. Only what comes later makes an entrance.
      if (el.getBoundingClientRect().top < innerHeight) el.dataset.seen = "before";
      else seen.observe(el);
    });
    document.querySelectorAll("#main .server").forEach((el) => live.observe(el));
    document.documentElement.setAttribute("data-reveal", "");
    return () => {
      seen.disconnect();
      live.disconnect();
      document.documentElement.removeAttribute("data-reveal");
    };
  }, [mode]);
  return null;
}
