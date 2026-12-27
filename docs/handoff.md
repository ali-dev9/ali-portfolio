# Current handoff

Active goal: support an exact numbered Studio entry alongside existing long slugs and publish the tested routing change on GitHub. Ali confirmed that Supabase is connected and will update Vercel himself. Local environment is Windows on D:, Node 20.20.2, npm 10.8.2 and Chrome. GitHub branch: `codex/studio-entry-digits`.

## Current checkpoint

- Shared route and setup validation, browser fixtures and setup docs updated. Only the ignored local `OWNER_ENTRY` value changed. All other settings were verified unchanged.
- Recovered results from the interrupted run. Lint, production build, and typecheck passed. Chrome passed all five tests with a numbered entry and both Home tests with a legacy long slug. Temporary directory checks passed for local setup and Preview validation.
- Restarted the verified build at http://127.0.0.1:3000/. Chrome confirmed the exact configured entry opens sign-in, plain `/admin`, a different number and the number without its leading zeros return 404, a wrong password is rejected, and the original local owner credentials and logout work.
- Changed paths: shared validator and runtime config, local setup and Preview scripts, Playwright config and Home tests, setup guide, decision log and handoff. The local environment file is ignored. Supabase and Vercel operations belong to Ali for this rollout.
- Release handoff: the fix belongs on `codex/studio-entry-digits`. After merging into `main`, edit `OWNER_ENTRY` under Vercel Project Settings → Environment Variables in the target environment. Use the exact local value, including leading zeros, and redeploy the merged commit to apply it.

## Initial build verification

- Slice 1 passed locally. A clean production build and Playwright on Chrome checked the public hero, signed-out Studio gating, /admin 404, invalid and valid sign-in, desktop/mobile live preview, draft save and reload, stale-write rejection, a separate signed-out browser seeing edits only after Publish, and logout.
- Changed paths: package and lockfile, Next and lint configuration, environment template, scripts/setup-local.mjs, src/app, src/components, src/lib, Playwright configuration and tests/home.spec.ts.
- Checks: npm install succeeded with an ESLint 9 deprecation notice. Lint and build passed. The first two browser runs found ambiguous selectors; the corrected run passed. Browser test data is isolated from the owner's local data.
- The initial checks used local JSON persistence and local sign-in. No hosted changes, real inbox test, real CV or project covers were part of those checks.
- Slice 2 passed locally. Chrome verified two draft project examples, cover upload and anonymous 404 on draft assets, category grouping versus public order, explicit reordering and publication, stable detail links, featured projects and full-list reachability, and mobile menu keyboard and touch operation. Lint and production build passed, and both Playwright tests passed. Earlier attempts corrected ambiguous browser selectors.
- Slice 2 paths: project routes and view/editor components, media and owner asset endpoints, immutable asset storage, local fixtures, homepage section controls, tests/projects.spec.ts.
- Slice 3 passed in local Chrome. Verified ongoing research without a Publications heading, supplied publication metadata, hiding an incomplete experience entry, a substantive timeline entry, About interests and a decoded public photo, PDF type rejection, a private draft replacement and an unchanged /cv URL serving the new PDF after Publish. The photo check caught a public image using the owner route, now fixed.
- Slice 3 paths: research/experience/About pages, /cv, shared section views and editors, tests/sections.spec.ts. Lint and production build passed. Slice 4 Social placement, link destinations, touch target and keyboard checks reached the contact form. Provider responses were verified in the completed slice below.
- Hosted status: the Vercel connection was denied project-list access under its current scope. Ali was sent its authorization link and asked for the two test targets. Supabase CLI reported no available project. No remote migration, deployment or email was sent.
- Slice 4 passed. Chrome checked the shared WhatsApp, Email and LinkedIn links in About and the footer, 44px targets and keyboard focus, a draft-only social edit, both placements updating at Publish, recoverable provider rejection, and provider acceptance distinguished from inbox receipt. The provider was a loopback fixture.
- Slice 5 local checks passed. PostgreSQL via PGlite applied the versioned migration against simulated Supabase Auth and Storage tables and verified owner versus anonymous policies, storage isolation, draft-only save, atomic publish, stale revisions, rate limits and revoked sessions. The actual Supabase project and Storage API are still unverified.
- Final local checks to this checkpoint: lint, typecheck, production build, migration test, four Chrome acceptance tests. All passed. Added Resend form, contact editor, real-service adapters, migration, Preview environment guard, setup guide and browser/database tests.
- Local preview is running at http://127.0.0.1:3000/. HTTP returned 200 and Chrome verified the actual local credentials can sign in and out. The public HTML did not contain the private entry. The Preview build guard rejected an unconfigured environment as expected.
- At the initial checkpoint the Vercel project-list retry returned 403. Ali later confirmed Supabase is connected and took ownership of the Vercel update for the routing change.

## Usage observations

| Time (PKT) | Meter/window | Remaining / reset | Source |
|---|---|---|---|
| 2026-12-27 00:30 | Session/context | Unavailable to agent | No session meter tool or owner reading at startup |
| 2026-12-27 00:30 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading before npm install |
| 2026-12-27 00:37 | Session/context | Unavailable to agent | No session meter tool or owner reading after slice 1 |
| 2026-12-27 00:37 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading after slice 1 |

| 2026-12-27 00:44 | Session/context | Unavailable to agent | No session meter tool or owner reading after slice 2 |
| 2026-12-27 00:44 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading after slice 2 |

| 2026-12-27 00:54 | Session/context | Unavailable to agent | No session meter tool or owner reading after slice 3 and before the database smoke-test dependency install |
| 2026-12-27 00:54 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading after slice 3 and before the database smoke-test dependency install |

| 2026-12-27 00:57 | Session/context | Unavailable to agent | No session meter tool or owner reading after slices 4 and 5 local checks |
| 2026-12-27 00:57 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading after slices 4 and 5 local checks |

| 2026-12-27 00:58 | Session/context | Unavailable to agent | No session meter tool or owner reading at completion |
| 2026-12-27 00:58 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading at completion |

| 2026-12-27 18:16 | Session/context | Unavailable to agent | No session meter tool or owner reading at route change startup |
| 2026-12-27 18:16 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading at route change startup |
| 2026-12-27 18:19 | Session/context | Unavailable to agent | No session meter tool or owner reading before build and browser checks |
| 2026-12-27 18:19 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading before build and browser checks |
| 2026-12-27 21:01 | Session/context | Unavailable to agent | No session meter tool or owner reading when resuming and recovering the checks |
| 2026-12-27 21:01 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading when resuming and recovering the checks |
| 2026-12-27 21:02 | Session/context | Unavailable to agent | No session meter tool or owner reading after the live local smoke check |
| 2026-12-27 21:02 | Subscription rate-limit windows | Unavailable to agent | No account meter or owner reading after the live local smoke check |

## Resume prompt

Read AGENTS.md and docs/handoff.md, check usage, then verify the Studio route after Ali merges the branch and redeploys with his chosen Vercel entry.
