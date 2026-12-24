import { useEffect, useRef, useState } from "react";
import { GlassPanel } from "@/components/GlassPanel";
import { Section } from "@/components/Section";
import { SectionTitle } from "@/components/SectionTitle";
import { skillGroups } from "@/data/skills";
import { overlay, useActivation } from "@/lib/journey";

const all = skillGroups.flatMap((g, panel) => g.skills.map((s, k) => ({ ...s, panel, port: (k + 1) / (g.skills.length + 1) })));
const firstOf = skillGroups.map((_, g) => skillGroups.slice(0, g).reduce((n, x) => n + x.skills.length, 0));

export function SkillsSection() {
  const { mode, skills: lit } = useActivation();
  const stage = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const wires = useRef<(SVGGElement | null)[]>([]);
  const [hot, setHot] = useState(-1);

  // Draw a line from the hub's on-screen position to a port on the facing edge of each panel.
  useEffect(() => {
    if (mode !== "pinned") return;
    let seen = "";
    overlay.hub = (x, y) => {
      const box = stage.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > innerHeight) return;
      const rects = panels.current.map((el) => el?.getBoundingClientRect());
      const key = `${x.toFixed(1)},${y.toFixed(1)},${rects.map((r) => r && `${r.left.toFixed(1)},${r.top.toFixed(1)}`)},${box.width}`;
      if (key === seen) return;
      seen = key;
      const hx = x - box.left;
      const hy = y - box.top;
      all.forEach((s, i) => {
        const r = rects[s.panel];
        const wire = wires.current[i];
        if (!r || !wire) return;
        const px = (r.left + r.width / 2 < x ? r.right : r.left) - box.left;
        const py = r.top + r.height * s.port - box.top;
        const d = `M${hx} ${hy} C${hx + (px - hx) * 0.55} ${hy} ${hx + (px - hx) * 0.45} ${py} ${px} ${py}`;
        wire.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
        wire.querySelector("circle")?.setAttribute("transform", `translate(${px} ${py})`);
      });
    };
    return () => {
      overlay.hub = null;
    };
  }, [mode]);

  return (
    <Section id="skills" labelledBy="skills-title">
      <div ref={stage} className="skills wrap">
        <SectionTitle id="skills-title">Skills</SectionTitle>
        <svg className="skill-lines" aria-hidden>
          {all.map((s, i) => (
            <g key={s.name} ref={(el) => void (wires.current[i] = el)} data-on={i < lit} data-hot={i === hot} style={{ "--n": i } as React.CSSProperties}>
              <path className="wire-glow" pathLength={1} />
              <path className="wire" pathLength={1} />
              <path className="pulse" pathLength={1} />
              <circle r={3.5} />
            </g>
          ))}
        </svg>
        <div className="skill-grid">
          {skillGroups.map((g, gi) => (
            <GlassPanel key={g.title} ref={(el) => void (panels.current[gi] = el)} className="skill-panel reveal" data-on={lit > firstOf[gi]}>
              <h3 className="font-display text-lg font-medium">{g.title}</h3>
              <ul className="skill-list">
                {g.skills.map((s, k) => {
                  const i = firstOf[gi] + k;
                  return (
                    <li
                      key={s.name}
                      className="skill"
                      data-on={i < lit}
                      style={{ "--n": k } as React.CSSProperties}
                      onPointerEnter={() => setHot(i)}
                      onPointerLeave={() => setHot(-1)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.logo} alt="" width={40} height={40} />
                      <span>{s.name}</span>
                    </li>
                  );
                })}
              </ul>
            </GlassPanel>
          ))}
        </div>
      </div>
    </Section>
  );
}
