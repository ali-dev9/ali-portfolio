# Muhammad Ali — Portfolio

My personal portfolio for sharing software projects, research, professional experience, and interests.

**[Visit the portfolio](https://muhammad-ali-portfolio-flax.vercel.app/)**

## Features

- Centered introduction with links to projects and my CV.
- Project cards with cover images, technology stacks, and individual detail pages.
- Research entries with support for ongoing work and publications.
- Experience section for freelance work, internships, and employment.
- About page with interests, a contact form, and social links.
- A downloadable CV that can be replaced through the private Studio.
- Responsive layouts for desktop and mobile.

## Content management

The private Studio provides authenticated access to manage portfolio content.

Changes can be saved as drafts, previewed at desktop and mobile sizes, and published to the public website. Projects can be organized into internal categories and arranged in a separate public display order.

Supabase provides authentication, database persistence, and file storage. The website is hosted on Vercel.

## Technology

- Next.js and React
- TypeScript
- Supabase
- Inter
- Vercel
- Playwright and ESLint

## Local development

Use Node.js 20.9 or newer. From the project folder, run:

```powershell
npm.cmd ci
npm.cmd run setup:local
npm.cmd run dev
```

Open http://127.0.0.1:3000.

The setup script generates local configuration when needed. The local development backend stores its data under `.portfolio-local/`.

## Checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:db
npm.cmd run test:e2e
```

Browser tests use Chrome and isolated test data. Database tests exercise the migration and access policies in a local PostgreSQL environment.