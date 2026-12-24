"use client";

import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { SECTIONS, SHARE, departAt, flight, journey, localProgress, scroller, syncActivation, type Mode, type SectionId } from "@/lib/journey";

const ramp = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** False until the first set-up has put the page where the visit starts. */
let placed = false;

/** The one master scroll timeline. Every section fills exactly a fifth of the journey, whatever its height. */
export function ScrollController({ mode }: { mode: Mode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    const main = document.getElementById("main")!;
    const sections = SECTIONS.map((s) => document.getElementById(s.id)!);
    const stages = sections.map((s) => s.querySelector<HTMLElement>("[data-stage]")!);
    const pinned = mode === "pinned";
    let timeline: gsap.core.Timeline | null = null;

    const apply = () => {
      if (pinned) {
        stages.forEach((stage, i) => {
          // Stages never scroll: they dissolve in place while the camera flies.
          const inn = i === 0 ? 1 : ramp(flight(i - 1), 0.46, 0.92);
          const out = ramp(flight(i), 0.02, 0.46);
          const o = Math.min(inn, 1 - out);
          const d = (1 - inn - out).toFixed(3);
          // Touch only the stages that moved: everything inside them restyles when this changes.
          if (stage.dataset.d === d) return;
          stage.dataset.d = d;
          stage.style.opacity = o.toFixed(3);
          // 1 = still ahead, 0 = here, -1 = left behind. CSS turns this into depth.
          stage.style.setProperty("--d", d);
          stage.toggleAttribute("data-live", o > 0.5);
          stage.toggleAttribute("data-near", o > 0.02);
          stage.toggleAttribute("data-still", o > 0.995);
        });
      } else {
        // The phone's cable: a rail beside the text, lit down to the packet.
        const y = Math.min(1, scrollY / Math.max(1, main.offsetHeight - innerHeight));
        const mark = innerHeight * (0.35 + y * 0.6);
        const lit = Math.min(main.offsetHeight, scrollY + mark);
        const stops = [...main.querySelectorAll("[data-rail]")].map((el) => [el, el.getBoundingClientRect().top + 16 < mark] as const);
        main.querySelector<HTMLElement>(".rail")!.style.setProperty("--rail", `${lit.toFixed(1)}px`);
        stops.forEach(([el, on]) => el.toggleAttribute("data-lit", on));
      }
      syncActivation(mode);
    };

    const build = () => {
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      // At the top of the page a new timeline has nothing to render, so it would leave the old position standing.
      journey.progress = 0;
      timeline = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: apply,
        scrollTrigger: { trigger: main, start: "top top", end: "bottom bottom", scrub: mode === "still" ? true : 0.7 },
      });
      sections.forEach((s, i) => {
        const last = i === sections.length - 1;
        const length = Math.max(1, s.offsetHeight - (last ? innerHeight : 0));
        timeline!.fromTo(journey, { progress: i * SHARE }, { progress: (i + 1) * SHARE, duration: length, immediateRender: false });
      });
      ScrollTrigger.refresh();
      apply();
    };

    const targetY = (i: number) => {
      const top = sections[i].getBoundingClientRect().top + scrollY;
      if (!pinned) return i === 0 ? 0 : top;
      const travel = sections[i].offsetHeight - (i === sections.length - 1 ? innerHeight : 0);
      return top + travel * SECTIONS[i].land;
    };
    scroller.to = (id: SectionId) => {
      const y = targetY(SECTIONS.findIndex((s) => s.id === id));
      if (mode === "still") return scrollTo(0, y);
      const distance = Math.abs(y - scrollY) / innerHeight;
      gsap.to(window, {
        scrollTo: { y, autoKill: true },
        duration: gsap.utils.clamp(0.7, 2.6, 0.6 + distance * 0.22),
        ease: "power2.inOut",
        overwrite: true,
      });
    };

    // Keyboard: tabbing into a stage that is not on screen yet brings its scene up.
    const onFocus = (e: FocusEvent) => {
      const i = sections.findIndex((s) => s.contains(e.target as Node));
      if (!pinned || i < 0 || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const p = localProgress(i);
      if (p < -0.02 || p > departAt(i) + 0.05 || (i === 4 && p < 0.6)) scrollTo(0, targetY(i));
    };
    document.addEventListener("focusin", onFocus);

    let last = 0;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      if (main.offsetHeight === last) return;
      last = main.offsetHeight;
      clearTimeout(timer);
      timer = window.setTimeout(build, 80);
    });

    // Go to where the visit starts before building, so the camera is there at once instead of flying past every scene.
    const { hold } = document.documentElement.dataset;
    const named = SECTIONS.findIndex((s) => `#${s.id}` === location.hash);
    if (hold) scrollTo(0, Number(hold));
    else if (named >= 0 && (placed || hold === "")) scrollTo(0, targetY(named));
    placed = true;
    build();
    last = main.offsetHeight;
    observer.observe(main);
    if (hold !== undefined) {
      delete document.documentElement.dataset.hold;
      if (pinned) main.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
    }

    // While the visitor is still on the first screen, rehearse the other scenes one by one.
    // Browsers prepare shadows, blurs and gradients the first time they draw them; better now than mid-flight.
    const flags = ["data-warm", "data-live", "data-near", "data-still"];
    let over = false;
    const rehearsals = pinned
      ? stages.map((stage, k) =>
          window.setTimeout(() => {
            if (journey.progress > 0.01) return;
            flags.forEach((f) => stage.setAttribute(f, ""));
            window.setTimeout(() => {
              // The layout changed meanwhile: these stages now belong to the other one.
              if (over) return;
              flags.forEach((f) => stage.removeAttribute(f));
              // Let the next update set this stage's real state again.
              delete stage.dataset.d;
              apply();
            }, 180);
          }, 2800 + k * 320),
        )
      : [];

    return () => {
      over = true;
      rehearsals.forEach(clearTimeout);
      flags.forEach((f) => stages.forEach((s) => s.removeAttribute(f)));
      observer.disconnect();
      clearTimeout(timer);
      document.removeEventListener("focusin", onFocus);
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      stages.forEach((s) => {
        s.removeAttribute("style");
        s.removeAttribute("data-live");
        s.removeAttribute("data-near");
        s.removeAttribute("data-still");
        s.removeAttribute("data-d");
      });
    };
  }, [mode]);

  return null;
}

/** Shared click handler for in-page links. */
export function goTo(id: SectionId) {
  return (e: { preventDefault(): void }) => {
    e.preventDefault();
    scroller.to(id);
    history.replaceState(null, "", id === "profile" ? location.pathname : `#${id}`);
  };
}
