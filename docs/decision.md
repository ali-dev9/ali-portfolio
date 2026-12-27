# Decision log

Append dated entries as the project develops. Use YYYY-MM-DD | status | decision | reason and impact | affected paths/checks. Keep the history when a decision is superseded.

| Date | Status | Decision | Reason and impact |
|---|---|---|---|
| 2026-12-26 | Owner-approved | Use a new folder and implement each public feature with its admin controls. | The old portfolio is being archived. The new editor and public view must work together. |
| 2026-12-26 | Owner-approved | Center the personal hero, use Inter, and include Explore my work and View CV. | The portfolio needs to work across career directions. Projects can change independently. |
| 2026-12-26 | Initial implementation choice | Start with Inter alone, bold headings and a restrained blue accent matching the last visual. | Keep typography consistent; the accent remains open to refinement. |
| 2026-12-26 | Agreed direction | Use the five internal categories in context.md. Public cards show cover, title and technologies in owner-selected order. | Ali wants internal organization and a simple visitor experience. |
| 2026-12-26 | Owner-approved | Allow research/publications, freelance and future job experience, hobbies, and replaceable PDF CV. | Serve recruiters and prospective MS supervisors while preserving accurate status. |
| 2026-12-26 | Owner-approved | About contains a contact form. About and every footer share the Social row in the latest image. | Enter WhatsApp, email and LinkedIn once. The latest icon-row decision supersedes the text-link rows. |
| 2026-12-26 | Agreed direction | Use an unlisted owner-selected route, username/password, Supabase, and a Vercel test deployment. | Stage and validate publishing with the owner. |
| 2026-12-26 | Owner-approved | Begin checkpointing and pause at 15% remaining; 10% is an emergency backstop. | Protect enough capacity for a verified handoff and a one-line resume prompt. |
| 2026-12-26 | Implementation proposal | Use Next.js App Router and TypeScript with Supabase and Vercel. | A straightforward way to share rendering and use server-side endpoints. Confirm compatibility locally and record the chosen stack before scaffolding. |

Still open: real contact values, PDF CV, experience details, project covers for public use, private sign-in route, hosted project identities and email provider. These do not block the local build.

## 2026-12-27 implementation

| Date | Status | Decision | Reason and impact | Affected paths/checks |
|---|---|---|---|---|
| 2026-12-27 | Implementation choice | Confirm Next.js App Router, React, TypeScript, npm and self-hosted Inter. | Node 20.20.2 meets Next.js 16.5.3 requirements. Local font files keep the build independent of Google Fonts. Confirms the 2026-12-26 framework proposal. | package.json, Next configuration, public layout |
| 2026-12-27 | Implementation choice | Keep a versioned owner draft and a separately projected public snapshot. Local persistence is explicitly selected and refused at runtime on Vercel. | Save can survive reload, publish can be atomic, and the public renderer never reads private metadata. Initial public data contains only the owner-supplied hero. | src/lib, future Supabase migration, anonymous browser checks |
| 2026-12-27 | Implementation choice | Use cryptographically generated local Studio credentials, an opaque one-hour session, server-side checks on owner actions, and an explicit version check on saves. | The local browser workflow can verify expiry design, logout, stale-write handling, and signed-out draft isolation before hosted access. | src/lib/auth.ts, src/lib/local.ts, src/app/actions.ts, tests/home.spec.ts |
| 2026-12-27 | Implementation choice | Give each project a stable UUID detail URL and store uploaded media under immutable IDs. Publish references to approved assets through the public snapshot. | Cover replacement, project renaming and editor grouping do not alter detail URLs or reveal draft files. Local-only supplied examples begin unlisted. | src/lib/assets.ts, public project and media routes, tests/projects.spec.ts |
| 2026-12-27 | Implementation choice | Treat ongoing research and published papers as separate public states and hide incomplete entries. Stream the selected CV at a stable /cv route. | Owners can replace or remove a draft PDF, and a failed or draft-only upload leaves the public PDF intact. A new About photo follows the same draft isolation as project covers. | src/components/section-views.tsx, src/app/cv, tests/sections.spec.ts |
| 2026-12-27 | Implementation choice | Use Resend's server-side API with an environment-only recipient, a honeypot, rate limits and idempotency keys. | The public form distinguishes provider acceptance from inbox receipt. Public social email is editable independently under Contact. | src/lib/contact-delivery.ts, src/app/contact-action.ts, tests/social.spec.ts |
| 2026-12-27 | Implementation choice | Use a dedicated Supabase owner row and server-side password sign-in scoped to the single owner UID. Keep drafts owner-readable, publish via a service-only compare-and-swap function with an owner session check, and keep the file bucket private. | Anonymous Supabase access can select the projected snapshot only. Hosted verification depends on access to the identified test project. | supabase/migrations, src/lib/auth.ts, src/lib/store.ts, src/lib/assets.ts |
| 2026-12-27 | Awaiting input | Keep the deployment and live email check pending the confirmed Vercel and Supabase targets, team access, and designated inbox. | Local acceptance is complete. No remote project or production deployment was created. | docs/setup.md, docs/handoff.md |
| 2026-12-27 | Owner-approved | Accept a private Studio entry made of `admin` plus a literal string of digits, alongside existing long slugs. | Updates the December 26 owner-selected route decision. Leading zeros are significant, only the configured entry serves sign-in, and the existing Vercel setting remains compatible. Ali confirmed Supabase is connected and owns the Vercel rollout. | src/lib/studio-entry.mjs, scripts/setup-local.mjs, scripts/check-preview-env.mjs, tests/home.spec.ts, docs/setup.md |
