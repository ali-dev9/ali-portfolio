"use client";

import { useState } from "react";
import { Folder, Plus } from "lucide-react";
import { categories, emptyProject, projectReady, type Content } from "@/lib/content";
import { Field, FileField, MoveButtons, move } from "./studio-fields";

type Project = Content["projects"][number];

export function ProjectsEditor({ projects, onChange, open, onOpen, setUploading }: {
  projects: Project[]; onChange: (projects: Project[]) => void; open: string;
  onOpen: (id: string) => void; setUploading: (busy: boolean) => void;
}) {
  const [grouped, setGrouped] = useState(false);

  function row(item: Project) {
    const index = projects.indexOf(item);
    return <article className="entry-editor" key={item.id}>
      <div className="entry-bar">
        <button type="button" className="entry-toggle" aria-expanded={open === item.id} onClick={() => onOpen(open === item.id ? "" : item.id)}>
          <Folder size={18} />{item.title || "Untitled project"}
          <span className="entry-status">{item.listed && projectReady(item) ? "Ready to publish" : "Draft only"}</span>
        </button>
        {!grouped && <MoveButtons label={item.title || "project"} index={index} count={projects.length} onMove={(direction) => onChange(move(projects, index, direction))} />}
      </div>
      {open === item.id && <ProjectFields item={item} setUploading={setUploading}
        onChange={(data) => onChange(projects.map((project) => project.id === item.id ? data : project))}
        remove={() => { onChange(projects.filter((project) => project.id !== item.id)); onOpen(""); }} />}
    </article>;
  }

  return <div className="collection-editor">
    <div className="collection-toolbar">
      <div className="segmented" aria-label="Project organization">
        <button type="button" aria-pressed={!grouped} onClick={() => setGrouped(false)}>Public order</button>
        <button type="button" aria-pressed={grouped} onClick={() => setGrouped(true)}>Group by category</button>
      </div>
      <button className="button secondary" type="button" onClick={() => {
        const item = emptyProject(crypto.randomUUID());
        onChange([...projects, item]);
        onOpen(item.id);
      }}><Plus size={17} />Add project</button>
    </div>
    {grouped
      ? <div className="collection-entries">{categories.map((category) => <details className="category-group" key={category} open>
        <summary>{category}</summary>
        <div className="category-entries">{projects.filter((entry) => entry.category === category).map(row)}</div>
      </details>)}</div>
      : <div className="collection-entries">{projects.length ? projects.map(row) : <p className="empty-state">No projects yet.</p>}</div>}
  </div>;
}

function ProjectFields({ item, onChange, remove, setUploading }: {
  item: Project; onChange: (item: Project) => void; remove: () => void; setUploading: (busy: boolean) => void;
}) {
  const longFields = [["summary", "Short summary", 600], ["overview", "Overview or problem", 3000], ["contribution", "My contribution", 3000], ["outcome", "Outcome", 3000]] as const;
  return <div className="fields entry-fields">
    <div className="field-grid">
      <Field label="Project title" value={item.title} max={120} onChange={(title) => onChange({ ...item, title })} />
      <label>Category (private)<select value={item.category} onChange={(event) => onChange({ ...item, category: event.target.value as Project["category"] })}>
        {categories.map((category) => <option key={category}>{category}</option>)}
      </select></label>
      <Field label="Technologies (comma-separated)" value={item.stack.join(",")} onChange={(value) => onChange({ ...item, stack: value.split(",") })} />
    </div>
    {longFields.map(([key, label, max]) => <Field key={key} label={label} value={item[key]} onChange={(value) => onChange({ ...item, [key]: value })} max={max} multiline />)}
    <FileField label="Project cover" value={item.cover} alt={item.alt} onChange={(cover) => onChange({ ...item, cover })} setUploading={setUploading} />
    <Field label="Cover alt text" value={item.alt} max={250} onChange={(alt) => onChange({ ...item, alt })} />
    {item.links.map((link, index) => <div className="field-grid" key={index}>
      <Field label={"Link label " + (index + 1)} value={link.label} max={80} onChange={(label) => onChange({ ...item, links: item.links.map((old, i) => i === index ? { ...old, label } : old) })} />
      <Field label={"Link URL " + (index + 1)} value={link.url} type="url" onChange={(url) => onChange({ ...item, links: item.links.map((old, i) => i === index ? { ...old, url } : old) })} />
      <button type="button" className="button subtle" onClick={() => onChange({ ...item, links: item.links.filter((_, i) => i !== index) })}>Remove link</button>
    </div>)}
    <div><button type="button" className="button secondary" onClick={() => onChange({ ...item, links: [...item.links, { label: "", url: "" }] })}>Add external link</button></div>
    <label className="check-field"><input type="checkbox" checked={item.listed} onChange={(event) => onChange({ ...item, listed: event.target.checked })} />Include when published</label>
    {item.listed && !projectReady(item) && <p className="field-note">Add a title, summary, technology, cover and alt text to publish this project.</p>}
    <div><button className="button subtle danger" type="button" onClick={remove}>Remove project</button></div>
  </div>;
}
