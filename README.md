# Bull Containers Static Migration

Static mirror and migration workspace for `bullcontainers.com`, prepared for deployment on Vercel.

## What is included

- Static mirrored site source in `site/bullcontainers.com`
- Regenerable mirroring script in `scripts/mirror.mjs`
- Production build copier in `scripts/build.mjs`
- Typographic and UX overrides in `site/bullcontainers.com/static`
- Audit notes in `docs/site-audit.md`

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

- The current result is a faithful static migration of the public site, including its current public routes.
- The contact form UI is preserved, but backend delivery should be connected to a secure service such as Resend, Formspree, or a serverless endpoint.
- Some internal pages still reflect demo content from the original WordPress theme because they are present in the live public site and were intentionally mirrored as-is.
