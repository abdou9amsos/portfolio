"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { contact } from "@/data/contact";
import { openGmail } from "@/lib/email";
import { getActivation, overlay } from "@/lib/journey";

type Field = "name" | "email" | "message";
const check: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim() ? "" : "Enter your name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com."),
  message: (v) => (v.trim() ? "" : "Write a message."),
};
const fields: Field[] = ["name", "email", "message"];
const labels: Record<Field, string> = { name: "Name", email: "Email", message: "Message" };

/**
 * No mail service is connected, so this opens a pre-filled draft in Gmail
 * and says so. To send directly, replace the
 * last step of `submit` with a request to your backend or email provider.
 */
export function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [draft, setDraft] = useState<{ subject: string; body: string } | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<Field, string>;
    const found = Object.fromEntries(fields.map((f) => [f, check[f](data[f])]).filter(([, m]) => m)) as typeof errors;
    setErrors(found);
    setDraft(null);
    const first = fields.find((f) => found[f]);
    if (first) return (form.elements.namedItem(first) as HTMLElement).focus();
    const subject = `Portfolio message from ${data.name.trim()}`;
    const body = `${data.message.trim()}\n\n${data.name.trim()}\n${data.email.trim()}`;
    setDraft({ subject, body });
    if (getActivation().mode !== "pinned") return openGmail(subject, body);
    // Let the packet pass through the portal first. Kept under a second so browsers still allow the new tab.
    const scene = form.closest(".contact");
    scene?.setAttribute("data-fire", "");
    overlay.fire = true;
    window.setTimeout(() => {
      scene?.removeAttribute("data-fire");
      openGmail(subject, body);
    }, 900);
  }

  return (
    <form noValidate onSubmit={submit} className="contact-form">
      {fields.map((f) => {
        const props = {
          id: `contact-${f}`,
          name: f,
          autoComplete: f === "message" ? "off" : f,
          "aria-invalid": errors[f] ? true : undefined,
          "aria-describedby": errors[f] ? `contact-${f}-error` : undefined,
          onChange: () => errors[f] && setErrors({ ...errors, [f]: "" }),
          className: "field",
        } as const;
        return (
          <div key={f}>
            <label htmlFor={props.id} className="mb-1 block text-sm text-muted">{labels[f]}</label>
            {f === "message" ? <textarea rows={4} {...props} /> : <input type={f === "email" ? "email" : "text"} {...props} />}
            {errors[f] && <p id={`contact-${f}-error`} className="mt-1 text-sm text-[#ff9fb0]">{errors[f]}</p>}
          </div>
        );
      })}
      <button type="submit" className="btn btn-primary mt-1 w-full">
        Send Message <Send size={17} className="btn-icon" aria-hidden />
      </button>
      <p role="status" className="text-sm text-muted">
        {draft ? (
          <>
            Gmail should now show a draft. It is only delivered once you send it there.{" "}
            <button type="button" onClick={() => openGmail(draft.subject, draft.body)} className="cursor-pointer text-cyan underline underline-offset-4">Open the draft again</button>
            . No Gmail? Write to {contact.email}.
          </>
        ) : (
          "This opens a draft in Gmail. Nothing is sent from this page."
        )}
      </p>
    </form>
  );
}
