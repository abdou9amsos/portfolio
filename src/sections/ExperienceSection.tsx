import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Section } from "@/components/Section";
import { SectionTitle } from "@/components/SectionTitle";
import { milestones, type Milestone } from "@/data/experience";
import { overlay, useActivation } from "@/lib/journey";

function Details({ m }: { m: Milestone }) {
  return (
    <>
      {m.summary && <p className="text-lg text-muted">{m.summary}</p>}
      {m.points && (
        <ul className="points" data-many={m.points.length > 3}>
          {m.points.map((p, i) => (
            <li key={p} className="bullet" style={{ "--n": i } as React.CSSProperties}>{p}</li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Pinned: labels ride on the 3D milestones and one glass panel shows the current one. */
function Journey({ reached }: { reached: number }) {
  const latest = Math.max(0, reached - 1);
  // A click wins until the packet reaches another milestone.
  const [picked, setPicked] = useState<{ index: number; during: number } | null>(null);
  const current = picked?.during === latest ? picked.index : latest;
  const m = milestones[current];
  const shown = reached > 0 ? current : -1;
  const panel = useRef<HTMLDivElement>(null);

  // The 3D scene enlarges this milestone and points the panel's light at it.
  useEffect(() => {
    overlay.current = shown;
  }, [shown]);
  useEffect(() => {
    const el = panel.current!;
    overlay.panel = el;
    // Scroll inside only when the text cannot fit (very short window, or enlarged text).
    const fit = new ResizeObserver(() => {
      const { paddingTop, paddingBottom } = getComputedStyle(el);
      const body = (el.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
      el.toggleAttribute("data-scroll", body + parseFloat(paddingTop) + parseFloat(paddingBottom) > el.clientHeight + 1);
    });
    fit.observe(el);
    return () => {
      fit.disconnect();
      overlay.panel = null;
    };
  }, []);

  return (
    <>
      <ol className="milestones">
        {milestones.map((item, i) => (
          <li key={item.label} ref={(el) => void (overlay.milestones[i] = el)} className="milestone" data-on={i < reached} data-current={i === shown}>
            <button type="button" aria-expanded={i === shown} aria-controls="milestone-panel" onClick={() => setPicked({ index: i, during: latest })}>
              <span className="flex items-center justify-center gap-2 font-display font-medium">
                <item.icon size={17} strokeWidth={1.7} aria-hidden /> {item.label}
              </span>
              {item.year && <span className="text-sm text-muted">{item.year}</span>}
            </button>
          </li>
        ))}
      </ol>
      <div id="milestone-panel" ref={panel} className="glass milestone-panel" data-on={reached > 0}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current} className="milestone-body" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22 }}>
            <div className="milestone-badge" aria-hidden>
              <m.icon strokeWidth={1.2} />
            </div>
            <div className="min-w-0 grow">
              <div className="milestone-head flex items-start justify-between gap-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold xl:text-[1.75rem]">{m.title}</h3>
                  {m.org !== m.label && <p className="mt-1 text-cyan">{m.org}</p>}
                </div>
                {m.year && <p className="font-display text-3xl text-cyan">{m.year}</p>}
              </div>
              <Details m={m} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

/** Flow: a plain vertical timeline that also works without JavaScript. */
function Stacked() {
  return (
    <ol className="stacked wrap">
      {milestones.map((m, i) => (
        <li key={m.label} className="reveal" data-rail="stop">
          <details className="glass" open={i === 0}>
            <summary>
              <m.icon size={22} strokeWidth={1.6} className="mt-1 shrink-0 text-cyan" aria-hidden />
              <span className="grow">
                <span className="block font-display text-lg font-medium">{m.title}</span>
                <span className="block text-sm text-muted">{m.org}</span>
              </span>
              {m.year && <span className="font-display text-cyan">{m.year}</span>}
            </summary>
            <div className="px-5 pb-5">
              <Details m={m} />
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

export function ExperienceSection() {
  const { mode, milestones: reached } = useActivation();
  return (
    <Section id="experience" labelledBy="experience-title">
      <SectionTitle id="experience-title" className="wrap">Experience &amp; Education</SectionTitle>
      {mode === "pinned" ? <Journey reached={reached} /> : <Stacked />}
    </Section>
  );
}
