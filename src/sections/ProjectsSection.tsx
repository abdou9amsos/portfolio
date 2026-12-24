import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { ProjectDialog, type Opened } from "@/components/ProjectDialog";
import { ProjectVisual } from "@/components/ProjectVisual";
import { Section } from "@/components/Section";
import { SectionTitle } from "@/components/SectionTitle";
import { projects } from "@/data/projects";
import { overlay, useActivation } from "@/lib/journey";

export function ProjectsSection() {
  const { mode, projects: lit } = useActivation();
  const [open, setOpen] = useState<Opened | null>(null);
  const hover = (i: number) => () => void (overlay.hovered = i);

  const show = (i: number) => (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (mode === "pinned") overlay.focus = i;
    setOpen({
      project: projects[i],
      flyIn: mode === "pinned",
      from: { x: r.x + r.width / 2 - innerWidth / 2, y: r.y + r.height / 2 - innerHeight / 2 },
    });
  };

  return (
    <Section id="projects" labelledBy="projects-title">
      <SectionTitle id="projects-title" className="wrap">Projects</SectionTitle>
      <ul className="servers">
        {projects.map((p, i) => (
          <li key={p.name} ref={(el) => void (overlay.servers[i] = el)} className="server reveal" data-on={i < lit} data-current={i === lit - 1}>
            <button
              type="button"
              className="server-card"
              aria-haspopup="dialog"
              onClick={show(i)}
              onPointerEnter={hover(i)}
              onPointerLeave={hover(-1)}
              onFocus={hover(i)}
              onBlur={hover(-1)}
            >
              <span className="server-head">
                <p.icon className="server-icon" strokeWidth={1.4} aria-hidden />
                <span className="server-number">{p.number}</span>
              </span>
              <span className="server-name">{p.name}</span>
              <span className="server-category">{p.category}</span>
              <span className="server-screen"><ProjectVisual name={p.name} /></span>
              <span className="server-open">
                Open <ArrowUpRight size={15} aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <ProjectDialog
        opened={open}
        onClose={() => {
          overlay.focus = -1;
          setOpen(null);
        }}
      />
    </Section>
  );
}
