"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, useActivation, type SectionId } from "@/lib/journey";
import { goTo } from "./ScrollController";

function Monogram() {
  return (
    <svg viewBox="0 0 46 26" className="h-6 w-auto" aria-hidden fill="none" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M3 23 14 4l11 19M8.5 16.5h11" stroke="#00D9FF" />
      <path d="M22 23V4l10.5 12L43 4v19" stroke="#087BFF" />
    </svg>
  );
}

export function Navigation() {
  const { section } = useActivation();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const go = (id: SectionId) => (e: React.MouseEvent) => {
    setOpen(false);
    goTo(id)(e);
  };

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  return (
    <header className="nav">
      <div className="nav-bar">
        <a href="#profile" onClick={go("profile")} className="flex items-center gap-3 font-display text-sm leading-tight font-semibold" aria-label="Abderrahmane Megamez, back to start">
          <Monogram />
          <span>Abderrahmane Megamez</span>
        </a>
        <nav aria-label="Primary" className="hidden gap-1 lg:flex">
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} onClick={go(s.id)} aria-current={section === i ? "true" : undefined} className="nav-link">
              {s.nav}
              {section === i && <motion.span layoutId="nav-active" className="nav-active" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} />}
            </a>
          ))}
        </nav>
        <a href="#contact" onClick={go("contact")} className="btn btn-outline btn-sm hidden lg:inline-flex">
          Let&apos;s Connect
        </a>
        <button ref={toggle} type="button" className="icon-btn lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="mobile-menu lg:hidden"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {SECTIONS.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} onClick={go(s.id)} aria-current={section === i ? "true" : undefined}>
                {s.nav}
              </a>
            ))}
            <a href="#contact" onClick={go("contact")} className="btn btn-primary mt-3">
              Let&apos;s Connect
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
