import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { goTo } from "@/components/ScrollController";
import { Section } from "@/components/Section";
import { profile } from "@/data/contact";
import { useActivation } from "@/lib/journey";

const step = (i: number) => ({ "--i": i }) as React.CSSProperties;

export function ProfileSection() {
  const { mode } = useActivation();
  const portrait = useRef<HTMLDivElement>(null);

  // Depth: the layers of the portrait drift apart slightly as the mouse moves.
  useEffect(() => {
    const el = portrait.current;
    if (mode !== "pinned" || !el) return;
    const x = gsap.quickTo(el, "--mx", { duration: 0.9, ease: "power3" });
    const y = gsap.quickTo(el, "--my", { duration: 0.9, ease: "power3" });
    const move = (e: PointerEvent) => {
      x((e.clientX / innerWidth) * 2 - 1);
      y((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [mode]);

  return (
    <Section id="profile" labelledBy="profile-title">
      <div className="hero wrap">
        <div className="hero-copy">
          <h1 id="profile-title" className="hero-name">
            <span className="rise" style={step(0)}>{profile.firstName}</span>{" "}
            <span className="rise text-cyan" style={step(1)}>{profile.lastName}</span>
          </h1>
          <p className="rise mt-5 font-display text-lg lg:text-xl" style={step(2)}>
            {profile.title.split(" | ").map((part, i) => (
              <span key={part}>{i > 0 && " | "}<span className="whitespace-nowrap">{part}</span></span>
            ))}
          </p>
          <p className="rise mt-5 max-w-[34rem] leading-relaxed text-muted" style={step(3)}>{profile.intro}</p>
          <p className="rise mt-3 max-w-[34rem] text-muted" style={step(4)}>{profile.supporting}</p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={step(5)}>
            <a href="#projects" onClick={goTo("projects")} className="btn btn-primary">
              View Projects <ArrowRight size={18} className="btn-icon" aria-hidden />
            </a>
            <a href="#contact" onClick={goTo("contact")} className="btn btn-outline">Get in Touch</a>
          </div>
        </div>
        {/* One photograph in two layers: recoloured scenery behind, the original person in front. */}
        <div className="portrait" ref={portrait}>
          <div className="portrait-glow" />
          <Image src="/images/portrait-scenery.webp" alt="" width={560} height={640} unoptimized priority className="portrait-scenery" />
          <Image src="/images/portrait-rim.webp" alt="" width={560} height={640} unoptimized className="portrait-rim" />
          <Image
            src="/images/portrait-person.webp"
            alt="Abderrahmane Megamez wearing sunglasses and a blue short-sleeved shirt, leaning against a doorway"
            width={560}
            height={640}
            unoptimized
            priority
            className="portrait-person"
          />
          <div className="portrait-mist" aria-hidden><i /><i /></div>
        </div>
      </div>
    </Section>
  );
}
