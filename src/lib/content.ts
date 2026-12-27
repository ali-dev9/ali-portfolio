import { z } from "zod";

export const categories = ["Websites & Apps", "Tools & Extensions", "Design & UX", "Data & Research", "AI & Automation"] as const;
export const homeSections = ["Projects", "Research", "Experience", "About"] as const;
export const sectionSchema = z.enum(homeSections);
const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1);
const id = z.uuid();
const webUrl = text(2048).refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}, "Enter an HTTP or HTTPS address.");

export const asset = z.object({
  file: z.string().regex(/^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$/),
});
const image = asset.extend({ file: z.string().regex(/^[a-f0-9-]{36}\.(jpg|png|webp)$/) });
const pdf = asset.extend({ file: z.string().regex(/^[a-f0-9-]{36}\.pdf$/) });

const publicProject = z.object({
  id,
  title: text(120),
  summary: text(600),
  stack: text(50).array().max(20).transform((items) => items.filter(Boolean)),
  cover: image.nullable(),
  alt: text(250),
  overview: text(3000),
  contribution: text(3000),
  outcome: text(3000),
  links: z.object({ label: text(80), url: webUrl }).array().max(12),
});
const project = publicProject.extend({
  category: z.enum(categories),
  listed: z.boolean(),
});

const research = z.object({
  id,
  title: text(180),
  summary: text(3000),
  role: text(500),
  team: text(500),
  status: z.enum(["Ongoing", "Completed", "Published"]),
  paper: webUrl,
  pdf: pdf.nullable(),
  venue: text(180),
  year: text(4).regex(/^(\d{4})?$/, "Enter a four-digit year."),
  doi: text(200).regex(/^(10\.\d{4,9}\/\S+)?$/, "Enter the DOI without a URL."),
});

const month = text(7).regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/, "Enter a month and year.");
const experience = z.object({
  id,
  role: text(150),
  organization: text(150),
  type: z.enum(["Freelance", "Internship", "Job"]),
  start: month,
  end: month,
  ongoing: z.boolean(),
  contribution: text(3000),
  projectId: id.or(z.literal("")),
}).refine(({ start, end, ongoing }) => ongoing || !start || !end || end >= start, {
  path: ["end"], message: "End month must be on or after the start month.",
});

const home = z.object({
  name: required(90),
  intro: required(300),
  location: text(100),
  workLabel: required(45),
  cvLabel: required(45),
  sections: z.object({ key: sectionSchema, visible: z.boolean() }).array().length(4)
    .refine((items) => new Set(items.map(({ key }) => key)).size === homeSections.length),
  featured: id.array().max(50),
});
const contact = z.object({
  whatsapp: text(36).transform((value) => value.replace(/[+\s()-]/g, ""))
    .pipe(z.string().regex(/^([1-9]\d{6,14})?$/, "Enter an international WhatsApp number with country code.")),
  email: z.email().or(z.literal("")),
  linkedin: webUrl.refine((value) => !value || /^https:\/\/(?:[a-z]{2}\.|www\.)?linkedin\.com\/in\/[^/?#]+\/?(?:[?#].*)?$/i.test(value), "Enter the HTTPS URL of your LinkedIn profile."),
});
const about = z.object({
  bio: text(3000),
  education: text(1500),
  interests: text(80).array().max(20).transform((items) => items.filter(Boolean)),
  photo: image.nullable(),
  photoAlt: text(250),
});

const common = {
  home,
  about,
  contact,
  cv: pdf.nullable(),
};
const unique = (items: { id: string }[]) => new Set(items.map((item) => item.id)).size === items.length;
export const draftSchema = z.object({
  ...common,
  projects: project.array().max(80).refine(unique),
  research: research.extend({ listed: z.boolean() }).array().max(80).refine(unique),
  experience: experience.extend({ listed: z.boolean() }).array().max(80).refine(unique),
});
export const publicSchema = z.object({
  ...common,
  projects: publicProject.array(),
  research: research.array(),
  experience: experience.array(),
});

export type Content = z.infer<typeof draftSchema>;
export type PublicContent = z.infer<typeof publicSchema>;
export type PublicProject = z.infer<typeof publicProject>;
export type Asset = z.infer<typeof asset>;
export type Section = z.infer<typeof sectionSchema>;
export type DraftSection = keyof Content;
export type Revision = { version: number; draft: Content; published: PublicContent };

export const initialContent: Content = {
  home: {
    name: "Muhammad Ali",
    intro: "Final-year software engineering student at Sukkur IBA University.",
    location: "",
    workLabel: "Explore my work",
    cvLabel: "View CV",
    sections: homeSections.map((key) => ({ key, visible: true })),
    featured: [],
  },
  projects: [],
  research: [],
  experience: [],
  about: { bio: "", education: "", interests: [], photo: null, photoAlt: "" },
  contact: { whatsapp: "", email: "", linkedin: "" },
  cv: null,
};

export function projectReady(item: Content["projects"][number]) {
  return !!(item.title && item.summary && item.stack.length && item.cover && item.alt);
}

export function researchReady(item: Content["research"][number]) {
  return !!(item.title && item.summary);
}

export function experienceReady(item: Content["experience"][number]) {
  return !!(item.role && item.organization && item.start && (item.ongoing || item.end) && item.contribution);
}

export function publicProjection(draft: Content): PublicContent {
  const projects = draft.projects.filter((entry) => entry.listed && projectReady(entry))
    .map((entry) => ({ ...entry, links: entry.links.filter(({ label, url }) => label && url) }));
  const ids = new Set(projects.map(({ id }) => id));
  return publicSchema.parse({
    ...draft,
    home: { ...draft.home, featured: draft.home.featured.filter((key) => ids.has(key)) },
    projects,
    research: draft.research.filter((entry) => entry.listed && researchReady(entry)).map((entry) =>
      entry.status === "Published" ? entry : { ...entry, venue: "", year: "", doi: "" },
    ),
    experience: draft.experience.filter((entry) => entry.listed && experienceReady(entry))
      .map((entry) => ({ ...entry, end: entry.ongoing ? "" : entry.end, projectId: ids.has(entry.projectId) ? entry.projectId : "" })),
    about: { ...draft.about, photo: draft.about.photoAlt ? draft.about.photo : null },
  });
}

export function assetFiles(data: Content | PublicContent) {
  return new Set([
    data.cv?.file,
    data.about.photo?.file,
    ...data.projects.map(({ cover }) => cover?.file),
    ...data.research.map(({ pdf }) => pdf?.file),
  ].filter((file): file is string => !!file));
}

export function draftPreview(draft: Content): PublicContent {
  return {
    ...draft,
    projects: draft.projects.filter((entry) => entry.title),
    research: draft.research.filter((entry) => entry.title),
    experience: draft.experience.filter((entry) => entry.role),
  };
}

export function emptyProject(id: string): Content["projects"][number] {
  return { id, title: "", summary: "", stack: [], cover: null, alt: "", overview: "", contribution: "", outcome: "", links: [], category: categories[0], listed: false };
}

export function emptyResearch(id: string): Content["research"][number] {
  return { id, title: "", summary: "", role: "", team: "", status: "Ongoing", paper: "", pdf: null, venue: "", year: "", doi: "", listed: false };
}

export function emptyExperience(id: string): Content["experience"][number] {
  return { id, role: "", organization: "", type: "Freelance", start: "", end: "", ongoing: false, contribution: "", projectId: "", listed: false };
}
