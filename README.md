# Muhammad Aliâ€™s portfolio

Public portfolio and private owner Studio, built with Next.js and TypeScript.

## Run locally on Windows

```powershell
npm.cmd ci
npm.cmd run setup:local
npm.cmd run dev
```

Open [the local homepage](http://127.0.0.1:3000). Read the generated `.env.local` privately for the Studio entry and credentials. The local adapter stores data and uploads in `.portfolio-local/`. The example projects and research entry start as drafts.

## Verify

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:db
npm.cmd run test:e2e
```

Browser tests use installed Chrome, isolated data, temporary credentials and a loopback email provider. The database test runs PostgreSQL locally with Supabase-compatible Auth and Storage tables to exercise the migration policies.

For Preview configuration, private owner provisioning and live acceptance checks, see the local setup guide in docs/setup.md.

