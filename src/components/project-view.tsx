import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Asset, PublicProject } from "@/lib/content";

export function assetUrl(asset: Asset, preview: boolean) {
  return (preview ? "/api/owner/assets/" : "/media/") + asset.file;
}

export function Cover({ asset, alt, preview = false, detail = false }: { asset: Asset; alt: string; preview?: boolean; detail?: boolean }) {
  // Owner uploads are intentionally served without the public image optimization cache.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={detail ? "detail-cover" : "card-cover"} src={assetUrl(asset, preview)} alt={alt} loading={detail ? "eager" : "lazy"} />
  );
}

export function ProjectGrid({ projects, preview = false }: { projects: PublicProject[]; preview?: boolean }) {
  if (!projects.length) return preview ? <p className="empty-state">Add a project in Studio to preview it here.</p> : null;
  return <div className="project-grid">
    {projects.map((item) => <article className="project-card" key={item.id}>
      {preview
        ? <div className="project-card-link"><ProjectCardBody item={item} preview /></div>
        : <Link className="project-card-link" href={"/projects/" + item.id}><ProjectCardBody item={item} /></Link>}
      {!preview && item.links.length > 0 && <div className="project-card-links"><ExternalLinks item={item} /></div>}
    </article>)}
  </div>;
}

function ProjectCardBody({ item, preview = false }: { item: PublicProject; preview?: boolean }) {
  return <>
    {item.cover ? <Cover asset={item.cover} alt={item.alt} preview={preview} /> : <div className="card-cover cover-placeholder">No cover added</div>}
    <div className="project-card-text">
      <h3>{item.title}</h3>
      {item.stack.length > 0 && <p className="stack">{item.stack.join(" · ")}</p>}
      <span className="project-card-cta">View project <ArrowRight size={17} aria-hidden="true" /></span>
    </div>
  </>;
}

function ExternalLinks({ item }: { item: PublicProject }) {
  return item.links.filter(({ label, url }) => label && url).map(({ label, url }, index) =>
    <a className="text-link" key={index} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={15} aria-hidden="true" /></a>,
  );
}

export function ProjectDetail({ item, preview = false }: { item: PublicProject; preview?: boolean }) {
  const details = [["Overview", item.overview], ["My contribution", item.contribution], ["Outcome", item.outcome]].filter(([, value]) => value);
  return <article className="detail-page">
    {!preview && <Link className="text-link" href="/projects"><ArrowLeft size={19} aria-hidden="true" />All projects</Link>}
    <div className="detail-heading">
      <h1>{item.title}</h1>
      {item.summary && <p className="page-intro">{item.summary}</p>}
      {item.stack.length > 0 && <p className="detail-stack"><strong>Technology</strong> {item.stack.join(" · ")}</p>}
      {item.links.length > 0 && <div className="external-links">{preview
        ? item.links.filter(({ label, url }) => label && url).map(({ label }, index) => <span key={index}>{label}</span>)
        : <ExternalLinks item={item} />}</div>}
    </div>
    {item.cover && <Cover asset={item.cover} alt={item.alt} preview={preview} detail />}
    {details.length > 0 && <div className="detail-facts">{details.map(([label, value]) =>
      <section key={label}><h2>{label}</h2><p>{value}</p></section>)}</div>}
  </article>;
}
