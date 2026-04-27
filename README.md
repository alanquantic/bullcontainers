# Bull Containers Static Migration

Static mirror and migration workspace for `bullcontainers.com`, prepared for deployment on Vercel.

## What is included

- Production-oriented static site source in `site/bullcontainers.com`
- Regenerable mirroring script in `scripts/mirror.mjs`
- Production build copier in `scripts/build.mjs`
- Typographic and UX overrides in `site/bullcontainers.com/static`
- Audit notes in `docs/site-audit.md`

## Primary routes

- `/`
- `/about/`
- `/solutions/`
- `/insights/`
- `/contact/`

Legacy `index.php/*` routes from the WordPress version are redirected where appropriate, and demo pages were removed from the main experience.

## Local commands

```bash
npm install
npm run dev
npm run build
```

## Vercel

This repo is ready for Vercel with:

- Build command: `npm run build`
- Output directory: `dist`

The configuration is already defined in `vercel.json`.

## Notes

- The current result preserves the brand, imagery, and useful editorial content from the old site while replacing the main UX with a cleaner static experience.
- The contact form UI is preserved, but backend delivery should be connected to a secure service such as Resend, Formspree, or a serverless endpoint.
- Legacy blog post URLs under `index.php/2023/07/21/*` remain available.
