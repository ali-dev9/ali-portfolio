# Initial prompt for Codex

Build Muhammad Ali’s editable portfolio and private studio in the folder I have opened. Read AGENTS.md, docs/context.md, docs/decision.md, docs/handoff.md and the five PNGs in docs/visuals/. Follow the latest Social row everywhere. Start implementing after a short plan. Continue through the approved slices until the requested preview is verified, a real external dependency blocks further work, or my usage pause rule triggers. Tell me what works with evidence.

## Where the implementation should live

Scaffold in this root. Suggested layout: src/app/ for public pages, private owner entry and server-side endpoints; src/components/ for shared public components and studio controls; src/lib/ for content validation, data access and integrations; supabase/migrations/ for versioned database and storage policies; public/ for static public assets only; docs/ for the brief, decisions and handoff. Keep the PNG references under docs/visuals/. Keep private files, secrets and draft uploads outside public/. A runtime route resolving the secret owner slug may be implemented using framework conventions. Keep the real slug outside source control.

Use Next.js and TypeScript as the initial technical recommendation. Keep dependencies small. On Windows use the project's existing drive, preferably D:, and existing compatible runtimes. Never clean another project or change system-wide caches or runtimes just to scaffold. Record routine decisions yourself and keep going. Put setup and test commands in a short README once they exist.

## Implementation sequence and acceptance checks

1. Build the shared centered hero and private Home editor together. Verify sign-in, rejection of unauthenticated private access, desktop/mobile live preview, save and reopen a draft, publish, and check the change in a separate signed-out session.
2. Build projects and their detail pages, owner editing, cover upload, private grouping and independent public ordering. Verify with two distinct draft examples. Switching admin grouping leaves public order unchanged. After reordering and publishing, the public grid changes. An anonymous client must not obtain category or draft fields from pages, APIs, Supabase or storage.
3. Add research/publications, experience, About/interests, optional photos, and CV upload/replacement. Exercise ongoing versus published research, hidden empty sections and replacing a PDF at its stable public URL. Verify that saving a new draft PDF leaves the published one accessible until Publish.
4. Add About's contact form and the reusable Social icons. Verify all three destinations in About and in the footer, keyboard/touch behavior, and updating a destination once. Check success and error paths. Exercise the real submission path with a designated test inbox when configured; distinguish provider acceptance from verified inbox receipt.
5. Connect the identified Supabase test project and deploy a Vercel Preview when access is available. Re-run the signed-in and public acceptance flow against the hosted preview; check logout, desktop/mobile layout, assets and draft isolation. Record genuine URLs for public preview only, checks passed, pending checks, and concrete blockers. Do the independent local work if external access is pending.

Before reporting completion run relevant lint/type/build checks and browser verification, record which environment was tested, and deliver a clear handoff. Do not publish claims from examples as verified achievements. Use test fixtures privately and document what content is still needed.

## Product brief included in this prompt

# Portfolio brief

## Purpose and content ownership

Muhammad Ali has completed semester seven of BS Software Engineering at Sukkur IBA University and is entering semester eight. Build a professional, adaptable personal site for job applications and prospective MS research/scholarship opportunities. Freelance work, future internships and employment belong in Experience. Use accurate owner-supplied material. Future papers are a goal. Avoid fictional publications, client lists, metrics, dates, contact details or specialization claims.

## Visual direction

Use docs/visuals/01-home.png for the centered hero, spacing, menu and card hierarchy. Use 02-project.png for project details, 03-about.png for form placement and 04-editor.png for admin behavior. The later 05-social.png supersedes ALL text contact lists and footer links drawn in the first three. Its enlarged illustration translates to small round icons in the actual site. The web browser should render real text, semantic HTML, responsive layouts and operable controls. Images are references, not backgrounds for entire webpages or project screenshots.

Use Inter throughout. Strong bold name, medium-weight labels, readable body. No Source Serif 4. White canvas, dark text, thin neutral dividers and a restrained blue accent (initial editable styling choice). Keep the hero about the person. On desktop the MA/home link and horizontal Projects, Research, Experience, About menu sit above the centered name and short intro. Use a compact, keyboard-accessible navigation menu on mobile; show only sections with public content. Preserve the header and Social footer on detail pages. Give the main work room for covers, whitespace and legible stack text.

## Public site and matching controls

1. Home. Initial name Muhammad Ali. Editable statement “Final-year software engineering student at Sukkur IBA University.” Optional location Sindh, Pakistan. Primary action “Explore my work” leads to the public projects collection; “View CV” opens the current general CV PDF. Support editing hero fields and button labels, featuring work, ordering or hiding homepage sections and choosing public project order. Keep the full collection reachable when featuring a subset. Offer sensible empty states for preview and hide unconfigured public links.
2. Projects. One public collection in the order Ali sets. Each card has a replaceable cover (screenshot, photo or AI illustration) with alt text, headline and technologies/tools. Cover and title open a stable detail URL, with visible keyboard focus and a clear mobile tap target. A supplied live demo, repository, Figma, report or other external link has its own descriptive label. Public detail shows back link, headline, short summary, stack, optional external links, larger cover, overview/problem, personal contribution and outcome when supplied.
3. Private project organization. One primary category per project. The five values are Websites & Apps, Tools & Extensions, Design & UX, Data & Research, AI & Automation. Owner can switch between the flat Public order view and Group by category. Grouping changes the editor view only. Keep categories, draft content and other private metadata out of all public projections and anonymous API/database reads. Public technology labels can include Python, Java, C++, Figma or any owner-entered value.
4. Research & publications. Enter title/question, summary, Ali's role, team/authors, status and optional paper URL/PDF, venue, year and DOI. Ongoing research can stand on its own. Show publication details only when supplied and accurate. Draft/preview example: Omission-Based Misleading News Detection in Urdu News, ongoing team FYP. Hide an empty Publications heading.
5. Experience. Editable role, client/organization, work type (freelance, internship, job), start/end dates or ongoing, contribution and optional project link. Timeline supports multiple entries. Keep incomplete sample rows in draft. Hide the public section until a substantive entry exists.
6. About. Editable short bio, education/background, interests and optional interest photo. Sample interests: hiking and public speaking. Include the contact form with Name, Email, Message and Send message. Deliver to the owner's configured inbox via a server-side email integration with input validation and basic spam/rate controls. Show a success state only when the provider accepts delivery, a recoverable failure when it does not, and clearly identify any unverified delivery. Keep credentials and recipient configuration server-side.
7. Social. One shared component in About next to the form, and in every public footer. Display “Social” plus three small circular icons, in order WhatsApp, Email, LinkedIn. Roughly 24 px visual marks with larger comfortable hit areas. Provide accessible names and visible focus. WhatsApp opens a wa.me chat for the configured international number (digits only in the URL), email uses mailto, and LinkedIn opens the saved profile URL. Edit these values once under Contact, update both placements on publish, omit missing destinations.
8. CV. Owner uploads/previews/replaces a PDF. The public CV button uses one stable destination across replacements. Keep a draft replacement private until published. Validate file type and size; a failed upload must preserve the currently published file.

## Studio, persistence and hosting

Use a single owner login with a username and password at a configurable, unlisted path. Choose a fresh path privately during setup. The owner's example slug is illustrative. A conventional /admin must not expose the editor. Keep the sign-in URL out of public navigation, client configuration, sitemap, fixtures and screenshots. Protect every private read, write, upload and publish server-side and enforce Supabase row/storage access controls. Initialize a real owner account through a private one-time setup; no public signup/default password or credentials in git/chat. Configure session expiry/logout. The path itself grants no access.

After sign-in open Home. Sidebar: Home, Projects, Research & publications, Experience, About, Contact, CV. Build each editor alongside its public output. Reuse public rendering for private desktop/mobile previews. Save Draft survives reload without changing public pages. Publish makes the intended revision live consistently. Handle concurrent/stale saves and partial uploads without losing newer edits. Provide View live after publish. Keep all content editable without changing source.

Supabase provides durable database, owner auth and storage. Vercel Preview is the hosted test target. Local work can begin with isolated fixtures or a development adapter if access is pending. Never silently use a local adapter in a hosted environment. Add versioned migrations, env template with names only, a lockfile, local run/build/check commands, and a documented private owner setup. Configure real services only against the identified test project. Ask for missing account/project selection or secrets through a secure setup mechanism. Keep prior portfolio/archive untouched. Production launch is a separate owner decision.

## Examples and test data

For local/preview demonstrations only: Dig Once — a solo municipal utility coordination hackathon prototype; Vite and Cloudflare Workers; private example category Websites & Apps. ASCII Video Player — renders video as terminal ASCII; Python; private example category Tools & Extensions. The Urdu news FYP belongs under ongoing research. Mockup street names, maps and generated images are illustrative. Put fictitious fixtures in development data and leave real public content to Ali. Ali can replace, reorder or remove all examples.

## Working agreement included in this prompt

# Owner instructions for Codex

This folder is Muhammad Ali's new portfolio project. Work in this root on Windows. Keep documentation under docs/. Read docs/context.md, docs/decision.md and docs/handoff.md before starting or resuming. For the initial build read docs/start.md and inspect the five images in docs/visuals/. New instructions from Ali take precedence. Build the public experience and its owner controls together.

## Decisions and checkpoints

Append important decisions to docs/decision.md as they are made. Record date, decision, reason, impact, and whether it is owner-approved, an implementation choice, or awaiting input. Include changes of direction, public behavior, schema, hosting, auth, data handling and scope. Link any superseding decision to the old one. Make ordinary reversible choices and keep moving. Ask when a choice changes agreed product behavior, incurs a charge, or would overwrite real data.

Update docs/handoff.md after each tested slice, before a long install, migration or deploy, and on pause or completion. Record the active goal, exact next task, changed paths, checks and outcomes, failures, outstanding inputs, and environment used. Keep it concise and resumable from disk. Exclude secrets, passwords, private admin URLs, personal phone numbers and raw environment values from logs, images and version control.

## Usage and pause policy

Interpret 15% and 10% as REMAINING. Track session/context capacity separately from each subscription rate-limit window exposed. At startup, before a long operation, and after each small slice, use reliable telemetry available to this session or a reading supplied by Ali. Record time, meter/window, remaining percentage, reset time when actually shown, and source in docs/handoff.md. If only percentage used is shown, compute remaining as 100 minus used for that same meter. Log tokens as tokens when only token totals are visible. Never estimate quota from tokens, time, completed tasks or chat length.

- When ANY observed applicable meter is at or below 15% remaining, enter checkpoint mode immediately. Start no new feature or long command. Leave in-flight writes in a consistent state, update decision.md and handoff.md, summarize to Ali, and PAUSE this run as soon as possible. Do not wait for 10%.
- If a reading first appears at or below 10%, or falls there while checkpointing, stop implementation immediately. Write a minimal durable checkpoint as the next safe action, give the summary and resume prompt, and stop. Avoid extra validation or cleanup at that point.
- The editor may show usage that the agent cannot see. Mark such meters “unavailable to agent”. Tell Ali once that he can check /status in the Codex IDE and send a reading or “checkpoint now”. A user warning triggers the same pause even if you cannot see a meter. Without telemetry, checkpoint every small verified slice and before lengthy operations. Do not promise automatic threshold detection or invent readings.
- On pause or completion always report what works, what was actually verified, what remains or is blocked, the last known readings, and the one-line resume prompt from docs/handoff.md. Resume only on Ali's request, after checking available capacity. If a known quota is still low, retain the checkpoint. A fresh session can restore context but account rate limits have their own reset times.
