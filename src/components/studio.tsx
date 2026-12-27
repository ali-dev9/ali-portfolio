"use client";

import { useActionState, useState, useTransition, type ReactNode } from "react";
import { ArrowDownToLine, BriefcaseBusiness, ExternalLink, FileText, Folder, House, LogOut, Mail, Monitor, Smartphone, UserRound } from "lucide-react";
import { login, logout, savePortfolio } from "@/app/actions";
import { draftPreview, type Content, type DraftSection } from "@/lib/content";
import { HomeView, PublicHeader } from "./public";
import { Field, FileField, move, MoveButtons } from "./studio-fields";
import { ProjectsEditor } from "./project-editor";
import { ProjectDetail, ProjectGrid } from "./project-view";
import { AboutEditor, ExperienceEditor, ResearchEditor } from "./content-editors";
import { AboutPageView, ExperienceList, ResearchList } from "./section-views";
import { AboutContact } from "./about-contact";
import { PublicFooter } from "./social";

const editorNotes: Record<DraftSection, string> = {
  home: "Edit your public homepage.",
  projects: "Edit your projects and set their public order.",
  research: "Manage your research and publication details.",
  experience: "Manage the entries on your experience timeline.",
  about: "Edit your bio, background and interests.",
  contact: "Edit your public social destinations.",
  cv: "Replace the PDF visitors open from your homepage.",
};

const tabs = [
  { key: "home", title: "Home", icon: House },
  { key: "projects", title: "Projects", icon: Folder },
  { key: "research", title: "Research & publications", icon: FileText },
  { key: "experience", title: "Experience", icon: BriefcaseBusiness },
  { key: "about", title: "About", icon: UserRound },
  { key: "contact", title: "Contact", icon: Mail },
  { key: "cv", title: "CV", icon: ArrowDownToLine },
] satisfies { key: DraftSection; title: string; icon: typeof House }[];

export function Login() {
  const [message, action, pending] = useActionState(login, "");
  return <main className="login-page">
    <div className="login-card">
      <div className="studio-brand"><span className="monogram">MA</span><span>Portfolio studio</span></div>
      <h1>Sign in</h1>
      <form className="fields" action={action}>
        <label>Username<input autoComplete="username" name="username" required maxLength={100} /></label>
        <label>Password<input type="password" autoComplete="current-password" name="password" required maxLength={200} /></label>
        {message && <p className="notice error" role="alert">{message}</p>}
        <button className="button primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  </main>;
}

function HomeEditor({ data, projects, onChange }: { data: Content["home"]; projects: Content["projects"]; onChange: (data: Content["home"]) => void }) {
  return <div className="fields">
    <Field label="Display name" max={90} value={data.name} onChange={(name) => onChange({ ...data, name })} />
    <Field label="Introduction" max={300} multiline value={data.intro} onChange={(intro) => onChange({ ...data, intro })} />
    <div className="field-grid">
      <Field label="Location (optional)" max={100} value={data.location} onChange={(location) => onChange({ ...data, location })} />
      <Field label="Projects button label" max={45} value={data.workLabel} onChange={(workLabel) => onChange({ ...data, workLabel })} />
      <Field label="CV button label" max={45} value={data.cvLabel} onChange={(cvLabel) => onChange({ ...data, cvLabel })} />
    </div>
    <details className="home-options">
      <summary>Homepage sections and featured work</summary>
      <div className="fields home-options-fields">
        <p className="field-note">Choose which sections appear on the homepage and the order visitors see them.</p>
        {data.sections.map(({ key, visible }, index) => <div className="section-option" key={key}>
          <label className="check-field"><input type="checkbox" checked={visible} onChange={(event) => onChange({
            ...data, sections: data.sections.map((section) => section.key === key ? { key, visible: event.target.checked } : section),
          })} />Show {key} on home</label>
          <MoveButtons label={key} index={index} count={data.sections.length} onMove={(direction) => onChange({ ...data, sections: move(data.sections, index, direction) })} />
        </div>)}
        {projects.length > 0 && <>
          <h3>Featured projects</h3>
          <p className="field-note">Choose a subset for the homepage. With no selection, the homepage shows the full public collection.</p>
          {projects.map(({ id, title }) => <label className="check-field" key={id}>
            <input type="checkbox" checked={data.featured.includes(id)} onChange={(event) => onChange({
              ...data, featured: event.target.checked ? [...data.featured, id] : data.featured.filter((key) => key !== id),
            })} />{title || "Untitled project"}
          </label>)}
        </>}
      </div>
    </details>
  </div>;
}

function Preview({ children }: { children: ReactNode }) {
  const [mobile, setMobile] = useState(false);
  return <section className="preview-panel" aria-label="Draft preview">
    <div className="preview-top">
      <div><h2>Draft preview</h2><p>Changes appear here as you edit.</p></div>
      <div className="segmented" aria-label="Preview size">
        <button aria-pressed={!mobile} onClick={() => setMobile(false)}><Monitor size={17} />Desktop</button>
        <button aria-pressed={mobile} onClick={() => setMobile(true)}><Smartphone size={17} />Mobile</button>
      </div>
    </div>
    <div id="preview-top" className={"preview-frame" + (mobile ? " mobile-frame" : "")}>{children}</div>
  </section>;
}

export function Studio({ initial }: { initial: { draft: Content; version: number } }) {
  const [draft, setDraft] = useState(initial.draft);
  const [version, setVersion] = useState(initial.version);
  const [active, setActive] = useState<DraftSection>("home");
  const [project, setProject] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState({ text: "", error: false });
  const [published, setPublished] = useState(false);
  const [pending, startTransition] = useTransition();

  function update<K extends DraftSection>(key: K, value: Content[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setNotice({ text: "", error: false });
  }

  function save(publish: boolean) {
    setNotice({ text: "", error: false });
    startTransition(async () => {
      try {
        const result = await savePortfolio(draft, version, publish);
        if ("error" in result) {
          setNotice({ text: result.error ?? "Save failed.", error: true });
          return;
        }
        setVersion(result.version);
        setDraft(result.data);
        setPublished(publish || published);
        setNotice({ text: publish ? "Published successfully." : "Draft saved.", error: false });
      } catch {
        setNotice({ text: "Studio could not reach the server. Try again.", error: true });
      }
    });
  }

  const preview = draftPreview(draft);
  const selectedProject = preview.projects.find(({ id }) => id === project);
  return <div className="studio">
    <header className="studio-header">
      <div className="studio-brand"><span className="monogram">MA</span><span>Portfolio studio</span></div>
      <form action={logout}><button className="button subtle"><LogOut size={16} />Sign out</button></form>
    </header>
    <div className="studio-body">
      <aside className="studio-sidebar" aria-label="Studio sections">
        {tabs.map(({ key, title, icon: Icon }) =>
          <button key={key} aria-current={active === key ? "page" : undefined} disabled={uploading} onClick={() => setActive(key)}><Icon size={19} />{title}</button>,
        )}
      </aside>
      <main className="studio-main">
        <div className="editor-header">
          <div><h1>{tabs.find(({ key }) => key === active)?.title}</h1><p>{editorNotes[active]}</p></div>
          <div className="editor-actions">
            {published && <a className="button subtle" href="/" target="_blank" rel="noreferrer">View live <ExternalLink size={15} /></a>}
            <button className="button secondary" onClick={() => save(false)} disabled={pending || uploading}>Save draft</button>
            <button className="button primary" onClick={() => save(true)} disabled={pending || uploading}>Publish</button>
          </div>
        </div>
        {notice.text && <p className={"notice" + (notice.error ? " error" : "")} role={notice.error ? "alert" : "status"}>{notice.text}</p>}
        <fieldset className="editor-fields" disabled={pending || uploading}>
          <legend className="sr-only">Editor fields</legend>
          {active === "home" && <HomeEditor data={draft.home} projects={draft.projects} onChange={(value) => update("home", value)} />}
          {active === "projects" && <ProjectsEditor projects={draft.projects} onChange={(value) => update("projects", value)} open={project} onOpen={setProject} setUploading={setUploading} />}
          {active === "research" && <ResearchEditor entries={draft.research} onChange={(value) => update("research", value)} setUploading={setUploading} />}
          {active === "experience" && <ExperienceEditor entries={draft.experience} projects={draft.projects} onChange={(value) => update("experience", value)} />}
          {active === "about" && <AboutEditor data={draft.about} onChange={(value) => update("about", value)} setUploading={setUploading} />}
          {active === "contact" && <div className="fields">
            <Field label="WhatsApp international number" value={draft.contact.whatsapp} onChange={(whatsapp) => update("contact", { ...draft.contact, whatsapp })} max={36} type="tel" />
            <Field label="Public email address" value={draft.contact.email} onChange={(email) => update("contact", { ...draft.contact, email })} max={254} type="email" />
            <Field label="LinkedIn profile URL" value={draft.contact.linkedin} onChange={(linkedin) => update("contact", { ...draft.contact, linkedin })} type="url" />
            <p className="field-note">These destinations appear on About and in every public footer after publishing. Form delivery uses the inbox configured on the server.</p>
          </div>}
          {active === "cv" && <div className="fields">
            <FileField label="General CV PDF" kind="pdf" value={draft.cv} onChange={(value) => update("cv", value)} setUploading={setUploading} />
            <p className="field-note">PDF up to 3 MB. Publish the draft to update the CV visitors can open.</p>
          </div>}
        </fieldset>
        <Preview>
          <PublicHeader data={preview} preview />
          {active === "home" && <HomeView data={preview} preview />}
          {active === "projects" && (selectedProject
            ? <ProjectDetail item={selectedProject} preview />
            : <section className="listing-page"><h1>Projects</h1><ProjectGrid projects={preview.projects} preview /></section>)}
          {active === "research" && <section className="listing-page"><h1>Research</h1><ResearchList entries={preview.research} preview /></section>}
          {active === "experience" && <section className="listing-page"><h1>Experience</h1><ExperienceList entries={preview.experience} preview /></section>}
          {(active === "about" || active === "contact") && <AboutPageView data={preview.about} preview><AboutContact contact={preview.contact} preview /></AboutPageView>}
          {active === "cv" && <HomeView data={preview} preview />}
          <PublicFooter contact={preview.contact} />
        </Preview>
      </main>
    </div>
  </div>;
}
