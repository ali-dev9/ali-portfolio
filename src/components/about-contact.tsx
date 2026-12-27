import type { PublicContent } from "@/lib/content";
import { ContactForm } from "./contact-form";
import { Social } from "./social";

export function AboutContact({ contact, preview = false, submissionKey = "" }: {
  contact: PublicContent["contact"]; preview?: boolean; submissionKey?: string;
}) {
  return <section className="contact-section">
    <h2>Get in touch</h2>
    <div className="contact-layout">
      <ContactForm submissionKey={submissionKey} preview={preview} />
      {(contact.whatsapp || contact.email || contact.linkedin) && <aside className="contact-social" aria-label="Social destinations">
        <Social contact={contact} />
      </aside>}
    </div>
  </section>;
}
