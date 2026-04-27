# Bull Containers Migration Audit

## Current public stack

- CMS: WordPress
- Page builder/plugins observed: Elementor, Elementor Pro, Prime Slider, Qi Addons for Elementor, WPForms, Pixelwars Core
- Theme observed: `archy-wp` with child theme `archy-child`
- Tracking observed: Google Tag Manager
- Public asset footprint mirrored in this workspace: ~828 files

## Public routes mirrored

- `/`
- `/index.php/about/`
- `/index.php/contact/`
- `/index.php/projects/`
- `/index.php/services/`
- `/index.php/news/`
- `/index.php/2023/07/`
- `/index.php/category/insights/`
- `/index.php/home/`
- `/index.php/home-03/`
- `/index.php/home-04/`
- `/index.php/home-05/`
- `/index.php/home-06/`
- `/index.php/home-07/`
- `/index.php/sample-page/`
- `/index.php/portfolio/*`
- `/index.php/2023/07/21/*`

## Important findings

- The homepage is the most customized page and clearly carries the Bull Containers branding, imagery, and partner links.
- Several internal pages still contain demo content from the `Archy` theme rather than Bull-specific business content.
- The site relies on many WordPress/theme assets for a mostly static presentation layer.
- The public contact form depends on WPForms and does not have a standalone backend outside WordPress.

## Recommendation

### Phase 1 completed here

- Preserve the current public UI and assets as a static mirror.
- Remove WordPress runtime dependency from public rendering.
- Keep the current look while reducing attack surface.

### Phase 2 recommended next

- Rebuild the mirrored pages into a hand-authored static architecture in Astro.
- Clean route structure from `/index.php/...` to `/about/`, `/contact/`, etc.
- Replace the current form with a secure serverless endpoint or transactional email workflow.
- Remove leftover demo pages or rewrite them with real Bull Containers content.
- Strip unused CSS and JS inherited from the WordPress theme to improve Lighthouse scores.
