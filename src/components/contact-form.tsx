"use client";

import { useActionState, useState } from "react";
import { sendMessage, type ContactState } from "@/app/contact-action";

const empty = { name: "", email: "", message: "" };

export function ContactForm({ submissionKey, preview = false }: { submissionKey: string; preview?: boolean }) {
  const [values, setValues] = useState(empty);
  const [status, submit, pending] = useActionState<ContactState, FormData>(async (previous, form) => {
    const result = await sendMessage(previous, form);
    if (result.kind === "accepted") setValues(empty);
    return result;
  }, { kind: "idle", message: "" });

  return <form className="contact-form" action={preview ? undefined : submit}>
    <fieldset className="fields" disabled={preview || pending}>
      <legend className="sr-only">Contact details</legend>
      <input name="key" type="hidden" value={submissionKey} />
      <div className="contact-honeypot" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Name<input autoComplete="name" name="name" required minLength={2} maxLength={100}
        value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /></label>
      <label>Email<input autoComplete="email" name="email" type="email" required maxLength={254}
        value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></label>
      <label>Message<textarea rows={5} name="message" required minLength={10} maxLength={3000}
        value={values.message} onChange={(event) => setValues({ ...values, message: event.target.value })} /></label>
      <div><button className="button primary" type="submit">{pending ? "Sending…" : "Send message"}</button></div>
    </fieldset>
    {status.message && <p className={"notice" + (status.kind === "error" ? " error" : "")} role={status.kind === "error" ? "alert" : "status"}>{status.message}</p>}
  </form>;
}
