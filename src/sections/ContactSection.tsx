import { Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { GlassPanel } from "@/components/GlassPanel";
import { Section } from "@/components/Section";
import { contact } from "@/data/contact";
import { gmailLink, openGmail } from "@/lib/email";
import { useActivation } from "@/lib/journey";

const Logo = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" width={22} height={22} />
);

const rows = [
  { label: "Email", value: contact.email, href: gmailLink(), icon: <Mail size={22} strokeWidth={1.6} className="text-cyan" aria-hidden /> },
  { label: "LinkedIn", value: contact.linkedin.label, href: contact.linkedin.url, icon: <Logo src="/logos/linkedin.svg" /> },
  { label: "GitHub", value: contact.github.label, href: contact.github.url, icon: <Logo src="/logos/github.svg" /> },
  { label: "Location", value: contact.location, icon: <MapPin size={22} strokeWidth={1.6} className="text-cyan" aria-hidden /> },
];

export function ContactSection() {
  const { portal } = useActivation();
  return (
    <Section id="contact" labelledBy="contact-title">
      <div className="contact wrap" data-on={portal}>
        <div className="contact-panels">
          <GlassPanel className="contact-panel reveal p-3 sm:p-6">
            <ul className="grid gap-2">
              {rows.map((r, i) => {
                const inner = (
                  <>
                    <span className="contact-icon" style={{ "--i": i } as React.CSSProperties}>{r.icon}</span>
                    <span className="min-w-0">
                      <span className="block font-display font-medium">{r.label}</span>
                      <span className="block text-sm break-words text-muted">{r.value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={r.label}>
                    {r.href ? (
                      <a
                        href={r.href}
                        onClick={(e) => {
                          if (r.label !== "Email") return;
                          e.preventDefault();
                          openGmail();
                        }}
                        className="contact-row" {...(r.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>{inner}</a>
                    ) : (
                      <div className="contact-row">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </GlassPanel>
          <GlassPanel className="contact-panel reveal p-5 sm:p-6">
            <ContactForm />
          </GlassPanel>
        </div>
        <div className="contact-message reveal" data-rail="title">
          <h2 id="contact-title" className="contact-title">{contact.closing}</h2>
          <p className="mx-auto mt-2 max-w-lg text-balance text-muted">{contact.supporting}</p>
        </div>
      </div>
      <footer className="footer">{contact.footer}</footer>
    </Section>
  );
}
