import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import { ProjectGrid } from "./project-view";
import { AboutBody, ExperienceList, ResearchList } from "./section-views";
import { PublicFooter } from "./social";
import type { PublicContent, Section } from "@/lib/content";

export const navLinks: { key: Section; href: string }[] = [
  { key: "Projects", href: "/projects" },
  { key: "Research", href: "/research" },
  { key: "Experience", href: "/experience" },
  { key: "About", href: "/about" },
];

export function sectionHasContent(key: Section, site: PublicContent) {
  switch (key) {
    case "Projects": return site.projects.length > 0;
    case "Research": return site.research.length > 0;
    case "Experience": return site.experience.length > 0;
    case "About": return !!(site.about.bio || site.about.education || site.about.interests.length || site.about.photo || site.contact.whatsapp || site.contact.email || site.contact.linkedin);
  }
}

export function PublicHeader({ data, current, preview = false }: { data: PublicContent; current?: Section; preview?: boolean }) {
  const items = navLinks.filter(({ key }) => sectionHasContent(key, data));
  const initials = data.home.name.trim().split(/\s+/).map((word) => Array.from(word)[0]).slice(0, 2).join("").toUpperCase() || "MA";
  const links = items.map(({ key, href }) =>
    <Link key={key} href={preview ? "#preview-top" : href} aria-current={current === key ? "page" : undefined}>{key}</Link>,
  );
  return <header className="site-header">
    <Link className="monogram" href={preview ? "#preview-top" : "/"} aria-label={data.home.name + ", home"}>{initials}</Link>
    {items.length > 0 && <>
      <nav aria-label="Main navigation" className="desktop-nav">{links}</nav>
      <details className="mobile-nav">
        <summary aria-label="Menu"><Menu size={20} aria-hidden="true" /></summary>
        <nav aria-label="Mobile navigation">{links}</nav>
      </details>
    </>}
  </header>;
}

export function PublicShell({ data, current, children }: { data: PublicContent; current?: Section; children: React.ReactNode }) {
  return <div className="site">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <PublicHeader data={data} current={current} />
    <main id="main-content">{children}</main>
    <PublicFooter contact={data.contact} />
  </div>;
}

export function HomeView({ data, preview = false }: { data: PublicContent; preview?: boolean }) {
  const { home } = data;
  const featured = data.projects.filter(({ id }) => home.featured.includes(id));
  const homeProjects = featured.length ? featured : data.projects;
  return <>
    <section className="hero" aria-label="Introduction">
      <h1>{home.name || "Display name"}</h1>
      <p className="hero-intro">{home.intro || "Your introduction appears here."}</p>
      {home.location && <p className="hero-location">{home.location}</p>}
      {(preview || data.projects.length > 0 || data.cv) && <div className="hero-actions">
        {data.projects.length > 0
          ? <Link className="button primary" href={preview ? "#home-projects" : "/projects"}>{home.workLabel}</Link>
          : preview && <span className="button primary muted-button">{home.workLabel || "Explore my work"}</span>}
        {data.cv
          ? <a className="button secondary" href={preview ? "/api/owner/assets/" + data.cv.file : "/cv"} target="_blank" rel="noreferrer">{home.cvLabel}</a>
          : preview && <span className="button secondary muted-button">{home.cvLabel || "View CV"}</span>}
      </div>}
    </section>
    {home.sections.map(({ key, visible }) => {
      if (!visible || (!preview && !sectionHasContent(key, data))) return null;
      if (key === "About" && !data.about.bio && !preview) return null;
      return <section id={"home-" + key.toLowerCase()} className="home-section" key={key}>
        <div className="section-heading">
          <h2>{key}</h2>
          {key === "Projects" && !preview && featured.length > 0 && featured.length < data.projects.length && <Link className="text-link" href="/projects">All projects <ArrowRight size={17} aria-hidden="true" /></Link>}
        </div>
        {key === "Projects" && <ProjectGrid projects={homeProjects} preview={preview} />}
        {key === "Research" && <ResearchList entries={data.research} compact preview={preview} />}
        {key === "Experience" && <ExperienceList entries={data.experience} compact preview={preview} />}
        {key === "About" && <AboutBody data={data.about} compact preview={preview} />}
      </section>;
    })}
  </>;
}
