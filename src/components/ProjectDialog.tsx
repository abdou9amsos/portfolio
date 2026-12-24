"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Project } from "@/data/projects";
import { ProjectVisual } from "./ProjectVisual";

/** `from` is the clicked card's offset from the screen centre; `flyIn` when the camera dives into the server. */
export type Opened = { project: Project; flyIn: boolean; from: { x: number; y: number } };

/** Expanded glass panel. The native dialog supplies the focus trap, Escape and focus return. */
export function ProjectDialog({ opened, onClose }: { opened: Opened | null; onClose: () => void }) {
  const project = opened?.project ?? null;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (project && !ref.current?.open) ref.current?.showModal();
    document.documentElement.style.overflow = project ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="project-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <AnimatePresence onExitComplete={() => ref.current?.close()}>
        {project && (
          <motion.div
            className="glass dialog-panel"
            initial={{ opacity: 0, scale: opened?.flyIn ? 0.45 : 0.94, x: (opened?.flyIn ? opened.from.x : 0) * 0.55, y: opened?.flyIn ? opened.from.y * 0.55 : 18 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10, transition: { duration: 0.22 } }}
            transition={{ duration: opened?.flyIn ? 0.62 : 0.32, delay: opened?.flyIn ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="dialog-screen"><ProjectVisual name={project.name} /></div>
            <div className="dialog-text">
            <button type="button" className="icon-btn absolute top-4 right-4" aria-label="Close project details" onClick={onClose}>
              <X size={18} />
            </button>
            <project.icon size={34} strokeWidth={1.5} className="text-cyan" aria-hidden />
            <h3 id="project-dialog-title" className="mt-4 font-display text-3xl font-semibold">
              {project.name}
            </h3>
            <p className="mt-1 text-cyan">{project.category}</p>
            <p className="mt-5 text-lg leading-relaxed">{project.description}</p>
            {project.features && (
              <>
                <h4 className="mt-6 font-display font-medium">Features</h4>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {project.features.map((f) => (
                    <li key={f} className="bullet">
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {project.sites && (
              <>
                <h4 className="mt-6 font-display font-medium">Websites</h4>
                <ul className="mt-3 grid gap-2">
                  {project.sites.map((s) => {
                    const inner = (
                      <>
                        <span className="min-w-0 grow">
                          <span className="block font-display font-medium">{s.name}</span>
                          <span className="block text-sm text-muted">{s.about}</span>
                        </span>
                        {s.url ? <span className="site-go">Visit <ExternalLink size={16} aria-hidden /></span> : <span className="site-soon">Coming soon</span>}
                      </>
                    );
                    return (
                      <li key={s.name}>
                        {s.url ? (
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="site">{inner}</a>
                        ) : (
                          <div className="site">{inner}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-7">
                Visit website <ExternalLink size={17} aria-hidden />
              </a>
            )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
