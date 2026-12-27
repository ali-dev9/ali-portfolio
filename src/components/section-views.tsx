import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicContent } from "@/lib/content";
import { assetUrl, Cover } from "./project-view";

type ResearchItem = PublicContent["research"][number];
type ExperienceItem = PublicContent["experience"][number];

export function ResearchList({ entries, compact = false, preview = false }: { entries: ResearchItem[]; compact?: boolean; preview?: boolean }) {
  if (!entries.length) return preview ? <p className="empty-state">Add a research entry to preview it here.</p> : null;
  if (compact) return <div className="record-list">{entries.map((entry) =>
    <article className="record-compact" key={entry.id}>
      <h3>{preview ? entry.title : <Link href={"/research#" + entry.id}>{entry.title}</Link>}</h3>
      <span className="status-pill">{entry.status}</span>
    </article>)}</div>;

  const work = entries.filter((entry) => entry.status !== "Published");
  const publications = entries.filter((entry) => entry.status === "Published");
  return <div className="record-list">
    {work.map((entry) => <ResearchCard entry={entry} key={entry.id} preview={preview} />)}
    {publications.length > 0 && <section className="publications">
      <h2>Publications</h2>
      <div className="record-list">{publications.map((entry) => <ResearchCard entry={entry} key={entry.id} preview={preview} />)}</div>
    </section>}
  </div>;
}

function ResearchCard({ entry, preview }: { entry: ResearchItem; preview: boolean }) {
  const citation = [entry.venue, entry.year].filter(Boolean).join(" · ");
  return <article className="record-card" id={entry.id}>
    <div className="record-heading"><h3>{entry.title}</h3><span className="status-pill">{entry.status}</span></div>
    {entry.summary && <p>{entry.summary}</p>}
    {(entry.role || entry.team) && <dl className="record-facts">
      {entry.role && <div><dt>My role</dt><dd>{entry.role}</dd></div>}
      {entry.team && <div><dt>{entry.status === "Published" ? "Authors" : "Team"}</dt><dd>{entry.team}</dd></div>}
    </dl>}
    {entry.status === "Published" && citation && <p>{citation}</p>}
    <div className="external-links">
      {!preview && entry.paper && <a href={entry.paper} className="text-link" target="_blank" rel="noreferrer">Read paper <ArrowUpRight size={15} /></a>}
      {entry.pdf && <a href={assetUrl(entry.pdf, preview)} className="text-link" target="_blank" rel="noreferrer">Open paper PDF <ArrowUpRight size={15} /></a>}
      {!preview && entry.status === "Published" && entry.doi && <a href={"https://doi.org/" + encodeURI(entry.doi)} className="text-link" target="_blank" rel="noreferrer">DOI {entry.doi}</a>}
    </div>
  </article>;
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value + "-01T00:00:00Z"));
}

export function ExperienceList({ entries, compact = false, preview = false }: { entries: ExperienceItem[]; compact?: boolean; preview?: boolean }) {
  if (!entries.length) return preview ? <p className="empty-state">Add an experience entry to preview it here.</p> : null;
  return <div className={compact ? "record-list" : "timeline"}>{entries.map((entry) => {
    const title = [entry.role, entry.organization].filter(Boolean).join(" · ");
    return <article className={compact ? "record-compact" : "record-card timeline-entry"} key={entry.id} id={entry.id}>
      <div className="record-heading"><h3>{compact && !preview ? <Link href={"/experience#" + entry.id}>{title}</Link> : title}</h3>
        <span className="status-pill">{entry.type}</span>
      </div>
      {!compact && <>
        {entry.start && <p className="date-range"><time dateTime={entry.start}>{formatMonth(entry.start)}</time>
          {entry.ongoing ? " – Present" : entry.end && <> – <time dateTime={entry.end}>{formatMonth(entry.end)}</time></>}
        </p>}
        {entry.contribution && <p>{entry.contribution}</p>}
        {!preview && entry.projectId && <Link className="text-link" href={"/projects/" + entry.projectId}>View related project <ArrowUpRight size={15} /></Link>}
      </>}
    </article>;
  })}</div>;
}

export function AboutBody({ data, preview = false, compact = false }: { data: PublicContent["about"]; preview?: boolean; compact?: boolean }) {
  const { bio, education, interests, photo, photoAlt } = data;
  if (compact) return <>
    {bio && <p className="page-intro about-bio">{bio}</p>}
    {!preview && <Link href="/about" className="text-link">More about me <ArrowUpRight size={15} /></Link>}
  </>;
  return <>
    {bio && <p className="page-intro about-bio">{bio}</p>}
    {education && <section className="about-section"><h2>Education</h2><p>{education}</p></section>}
    {(interests.length > 0 || photo) && <section className="about-section interests">
      <div><h2>Interests</h2>{interests.length > 0 && <ul>{interests.map((item, index) => <li key={index}>{item}</li>)}</ul>}</div>
      {photo && <Cover asset={photo} alt={photoAlt} preview={preview} />}
    </section>}
    {preview && !bio && !education && !interests.length && !photo && <p className="empty-state">Add a bio, education or interests to preview this page.</p>}
  </>;
}

export function AboutPageView({ data, preview = false, children }: { data: PublicContent["about"]; preview?: boolean; children?: React.ReactNode }) {
  return <article className="listing-page about-page">
    <h1>About me</h1>
    <AboutBody data={data} preview={preview} />
    {children}
  </article>;
}
