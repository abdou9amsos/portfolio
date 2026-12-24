import type { ReactNode } from "react";
import { SECTIONS, type SectionId } from "@/lib/journey";

/** What ScrollController says about the stage on show. The home page is on show from the first frame, before any script. */
const onShow = { "data-live": "", "data-near": "", "data-still": "" };

/** In pinned mode the section is tall and its stage sticks; in flow mode both are ordinary blocks. */
export function Section({ id, labelledBy, children }: { id: SectionId; labelledBy: string; children: ReactNode }) {
  const { vh } = SECTIONS.find((s) => s.id === id)!;
  return (
    <section id={id} aria-labelledby={labelledBy} className="section" style={{ "--vh": vh } as React.CSSProperties}>
      <div data-stage {...(id === SECTIONS[0].id && onShow)} className={`stage stage-${id}`}>
        {children}
      </div>
    </section>
  );
}
