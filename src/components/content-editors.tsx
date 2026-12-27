"use client";

import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { emptyExperience, emptyResearch, experienceReady, researchReady, type Content } from "@/lib/content";
import { Field, FileField, MoveButtons, move } from "./studio-fields";

type Research = Content["research"][number];
type Experience = Content["experience"][number];
type SetUploading = (busy: boolean) => void;

function RecordEditor<T extends { id: string; listed: boolean }>({ entries, change, name, label, create, ready, children }: {
  entries: T[]; change: (items: T[]) => void; name: string; label: (item: T) => string;
  create: (id: string) => T; ready: (item: T) => boolean; children: (item: T, change: (item: T) => void) => ReactNode;
}) {
  const [open, setOpen] = useState("");
  return <div>
    <div className="collection-toolbar">
      <button className="button secondary" type="button" onClick={() => {
        const item = create(crypto.randomUUID());
        change([...entries, item]);
        setOpen(item.id);
      }}><Plus size={17} />Add {name}</button>
    </div>
    <div className="collection-entries">
      {!entries.length && <p className="empty-state">No entries yet.</p>}
      {entries.map((item, index) => {
        const title = label(item) || "Untitled entry";
        const update = (value: T) => change(entries.map((entry) => entry.id === item.id ? value : entry));
        return <article className="entry-editor" key={item.id}>
          <div className="entry-bar">
            <button className="entry-toggle" type="button" aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? "" : item.id)}>
              {title}<span className="entry-status">{item.listed && ready(item) ? "Ready to publish" : "Draft only"}</span>
            </button>
            <MoveButtons label={title} index={index} count={entries.length} onMove={(direction) => change(move(entries, index, direction))} />
          </div>
          {open === item.id && <div className="fields entry-fields">
            {children(item, update)}
            <label className="check-field"><input type="checkbox" checked={item.listed} onChange={(event) => update({ ...item, listed: event.target.checked })} />Include when published</label>
            {item.listed && !ready(item) && <p className="field-note">Complete the required details to publish this entry.</p>}
            <div><button type="button" className="button subtle danger" onClick={() => change(entries.filter(({ id }) => id !== item.id))}>Remove entry</button></div>
          </div>}
        </article>;
      })}
    </div>
  </div>;
}

export function ResearchEditor({ entries, onChange, setUploading }: { entries: Research[]; onChange: (entries: Research[]) => void; setUploading: SetUploading }) {
  return <RecordEditor entries={entries} change={onChange} name="research" label={(item) => item.title} create={emptyResearch} ready={researchReady}>
    {(item, update) => <>
      <div className="field-grid">
        <Field label="Title or research question" value={item.title} onChange={(title) => update({ ...item, title })} max={180} />
        <label>Status<select value={item.status} onChange={(event) => update({ ...item, status: event.target.value as Research["status"] })}>
          <option>Ongoing</option><option>Completed</option><option>Published</option>
        </select></label>
        <Field label="My role" value={item.role} onChange={(role) => update({ ...item, role })} max={500} />
      </div>
      <Field label="Research summary" value={item.summary} onChange={(summary) => update({ ...item, summary })} max={3000} multiline />
      <Field label="Team or authors" value={item.team} onChange={(team) => update({ ...item, team })} max={500} />
      <Field label="Paper URL (optional)" value={item.paper} onChange={(paper) => update({ ...item, paper })} type="url" />
      <FileField label="Paper PDF (optional)" kind="pdf" value={item.pdf} onChange={(pdf) => update({ ...item, pdf })} setUploading={setUploading} />
      {item.status === "Published" && <div className="field-grid">
        <Field label="Venue" value={item.venue} onChange={(venue) => update({ ...item, venue })} max={180} />
        <Field label="Year" value={item.year} onChange={(year) => update({ ...item, year })} max={4} />
        <Field label="DOI" value={item.doi} onChange={(doi) => update({ ...item, doi })} max={200} />
      </div>}
    </>}
  </RecordEditor>;
}

export function ExperienceEditor({ entries, projects, onChange }: { entries: Experience[]; projects: Content["projects"]; onChange: (entries: Experience[]) => void }) {
  return <RecordEditor entries={entries} change={onChange} name="experience" label={(item) => item.role} create={emptyExperience} ready={experienceReady}>
    {(item, update) => <>
      <div className="field-grid">
        <Field label="Role" value={item.role} onChange={(role) => update({ ...item, role })} max={150} />
        <Field label="Client or organization" value={item.organization} onChange={(organization) => update({ ...item, organization })} max={150} />
        <label>Work type<select value={item.type} onChange={(event) => update({ ...item, type: event.target.value as Experience["type"] })}>
          <option>Freelance</option><option>Internship</option><option>Job</option>
        </select></label>
      </div>
      <div className="field-grid">
        <Field label="Start month" type="month" value={item.start} onChange={(start) => update({ ...item, start })} />
        {!item.ongoing && <Field label="End month" type="month" value={item.end} onChange={(end) => update({ ...item, end })} />}
        <label className="check-field"><input type="checkbox" checked={item.ongoing} onChange={(event) => update({ ...item, ongoing: event.target.checked })} />Ongoing</label>
      </div>
      <Field label="Contribution" value={item.contribution} onChange={(contribution) => update({ ...item, contribution })} max={3000} multiline />
      <label>Related project (optional)<select value={item.projectId} onChange={(event) => update({ ...item, projectId: event.target.value })}>
        <option value="">No linked project</option>
        {projects.filter(({ title }) => title).map(({ title, id }) => <option value={id} key={id}>{title}</option>)}
      </select></label>
    </>}
  </RecordEditor>;
}

export function AboutEditor({ data, onChange, setUploading }: { data: Content["about"]; onChange: (data: Content["about"]) => void; setUploading: SetUploading }) {
  return <div className="fields">
    <Field label="Short bio" value={data.bio} onChange={(bio) => onChange({ ...data, bio })} max={3000} multiline />
    <Field label="Education and background" value={data.education} onChange={(education) => onChange({ ...data, education })} max={1500} multiline />
    <Field label="Interests (comma-separated)" value={data.interests.join(",")} onChange={(value) => onChange({ ...data, interests: value.split(",") })} />
    <FileField label="Interest photo (optional)" value={data.photo} alt={data.photoAlt} onChange={(photo) => onChange({ ...data, photo })} setUploading={setUploading} />
    <Field label="Photo alt text" value={data.photoAlt} onChange={(photoAlt) => onChange({ ...data, photoAlt })} max={250} />
  </div>;
}
