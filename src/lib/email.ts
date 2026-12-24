import { contact } from "@/data/contact";

const query = (params: Record<string, string>) =>
  Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");

/** Gmail's compose page on the web, already addressed. */
export const gmailLink = (subject = "", body = "") =>
  `https://mail.google.com/mail/?${query({ view: "cm", fs: "1", to: contact.email, su: subject, body })}`;

/**
 * Opens a Gmail draft. It never uses a plain
 * `mailto:` link, because that opens the device's default app (often Outlook).
 * Phones open the Gmail app; computers open Gmail in a new tab.
 */
export function openGmail(subject = "", body = "") {
  const web = gmailLink(subject, body);
  const ua = navigator.userAgent;
  let href = web;
  if (/Android/i.test(ua)) {
    // Names the Gmail app explicitly; without it, the browser opens Gmail on the web.
    href = `intent:${contact.email}?${query({ subject, body })}#Intent;scheme=mailto;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(web)};end`;
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    href = `googlegmail:///co?${query({ to: contact.email, subject, body })}`;
  }
  if (href !== web) window.location.href = href;
  else {
    // A link click, because popup blockers can silently drop window.open.
    Object.assign(document.createElement("a"), { href, target: "_blank", rel: "noopener noreferrer" }).click();
  }
}
