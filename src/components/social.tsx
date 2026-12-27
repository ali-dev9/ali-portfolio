import { Mail, MessageCircle, Phone } from "lucide-react";
import type { PublicContent } from "@/lib/content";

export function Social({ contact }: { contact: PublicContent["contact"] }) {
  const phone = contact.whatsapp.replace(/\D/g, "");
  const links = [
    { name: "WhatsApp", style: "whatsapp", href: /^[1-9]\d{6,14}$/.test(phone) ? "https://wa.me/" + phone : "",
      icon: <><MessageCircle size={17} /><Phone size={8} className="phone-mark" fill="currentColor" /></>, external: true },
    { name: "Email", style: "email", href: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ? "mailto:" + encodeURIComponent(contact.email).replace("%40", "@") : "",
      icon: <Mail size={17} />, external: false },
    { name: "LinkedIn", style: "linkedin", href: /^https:\/\/(?:[a-z]{2}\.|www\.)?linkedin\.com\/in\/[^/?#]+\/?(?:[?#].*)?$/i.test(contact.linkedin) ? contact.linkedin : "",
      icon: <span className="linkedin-mark">in</span>, external: true },
  ].filter(({ href }) => href);
  if (!links.length) return null;
  return <div className="social-row">
    <span className="social-label">Social</span>
    <ul>{links.map(({ name, style, href, icon, external }) => <li key={name}>
      <a className="social-link" href={href} aria-label={name} title={name} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
        <span className={"social-icon " + style} aria-hidden="true">{icon}</span>
      </a>
    </li>)}</ul>
  </div>;
}

export function PublicFooter({ contact }: { contact: PublicContent["contact"] }) {
  if (!contact.whatsapp && !contact.email && !contact.linkedin) return null;
  return <footer className="site-footer"><Social contact={contact} /></footer>;
}
