"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { Asset } from "@/lib/content";
import { assetUrl, Cover } from "./project-view";

export function Field({ label, value, onChange, max, multiline = false, type = "text" }: {
  label: string; value: string; onChange: (value: string) => void; max?: number; multiline?: boolean; type?: string;
}) {
  return <label>{label}{multiline
    ? <textarea value={value} maxLength={max} onChange={(event) => onChange(event.target.value)} rows={3} />
    : <input value={value} type={type} maxLength={max} onChange={(event) => onChange(event.target.value)} />}</label>;
}

export function move<T>(items: T[], index: number, direction: number) {
  const next = [...items];
  [next[index], next[index + direction]] = [next[index + direction], next[index]];
  return next;
}

export function MoveButtons({ label, index, count, onMove }: { label: string; index: number; count: number; onMove: (direction: number) => void }) {
  return <div className="move-buttons">
    <button type="button" className="icon-button" aria-label={"Move " + label + " up"} onClick={() => onMove(-1)} disabled={index === 0}><ArrowUp size={17} /></button>
    <button type="button" className="icon-button" aria-label={"Move " + label + " down"} onClick={() => onMove(1)} disabled={index === count - 1}><ArrowDown size={17} /></button>
  </div>;
}

export function FileField({ label, value, kind = "image", onChange, setUploading, alt = "" }: {
  label: string; value: Asset | null; kind?: "image" | "pdf"; onChange: (value: Asset | null) => void;
  setUploading: (busy: boolean) => void; alt?: string;
}) {
  const [status, setStatus] = useState({ message: "", error: false });
  const [pending, setPending] = useState(false);
  async function upload(file: File) {
    const payload = new FormData();
    payload.set("file", file);
    payload.set("kind", kind);
    setPending(true);
    setUploading(true);
    setStatus({ message: "Uploading…", error: false });
    try {
      const response = await fetch("/api/owner/assets", { method: "POST", body: payload });
      if (response.status === 404) throw new Error("Your session expired. Sign in again and retry.");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The upload failed.");
      onChange(result);
      setStatus({ message: "File uploaded. Save your draft to keep the selection.", error: false });
    } catch (error) {
      setStatus({ message: error instanceof Error ? error.message : "The upload failed.", error: true });
    } finally {
      setPending(false);
      setUploading(false);
    }
  }
  return <div className="file-field">
    <label>{label}<input type="file" disabled={pending} accept={kind === "pdf" ? "application/pdf" : "image/jpeg,image/png,image/webp"} onChange={(event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) void upload(file);
    }} /></label>
    {value && <div className="file-selection">
      {kind === "pdf"
        ? <Link className="text-link" href={assetUrl(value, true)} target="_blank" rel="noreferrer">Open draft PDF</Link>
        : <Cover asset={value} alt={alt} preview />}
      <button className="button subtle" type="button" disabled={pending} onClick={() => { onChange(null); setStatus({ message: "", error: false }); }}>Remove file</button>
    </div>}
    {status.message && <p className={"notice" + (status.error ? " error" : "")} role={status.error ? "alert" : "status"}>{status.message}</p>}
  </div>;
}
