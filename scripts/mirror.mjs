import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import scrape from 'website-scraper';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outputDir = path.join(projectRoot, 'site');
const siteRoot = path.join(outputDir, 'bullcontainers.com');

const urls = [
  'https://bullcontainers.com/',
  'https://bullcontainers.com/index.php/about/',
  'https://bullcontainers.com/index.php/contact/',
  'https://bullcontainers.com/index.php/projects/',
  'https://bullcontainers.com/index.php/services/',
  'https://bullcontainers.com/index.php/news/',
  'https://bullcontainers.com/index.php/2023/07/',
  'https://bullcontainers.com/index.php/category/insights/',
  'https://bullcontainers.com/index.php/home/',
  'https://bullcontainers.com/index.php/home-03/',
  'https://bullcontainers.com/index.php/home-04/',
  'https://bullcontainers.com/index.php/home-05/',
  'https://bullcontainers.com/index.php/home-06/',
  'https://bullcontainers.com/index.php/home-07/',
  'https://bullcontainers.com/index.php/sample-page/',
  'https://bullcontainers.com/index.php/portfolio/landmarks/',
  'https://bullcontainers.com/index.php/portfolio/skyscrapers/',
  'https://bullcontainers.com/index.php/portfolio/museums/',
  'https://bullcontainers.com/index.php/portfolio/theme-parks/',
  'https://bullcontainers.com/index.php/portfolio/sports-stadiums/',
  'https://bullcontainers.com/index.php/portfolio/the-petronas-twin-towers/',
  'https://bullcontainers.com/index.php/2023/07/21/discover-your-dream-workspace-shipping-container-office-for-sale/',
  'https://bullcontainers.com/index.php/2023/07/21/on-the-move-efficiency-the-benefits-of-a-portable-office-container/',
  'https://bullcontainers.com/index.php/2023/07/21/redefining-the-workplace-the-rise-of-the-container-office-building/'
];

const allowedHosts = new Set([
  'bullcontainers.com',
  'www.bullcontainers.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

const blockedPatterns = [
  'googletagmanager.com',
  '/feed/',
  '/comments/feed/',
  '/wp-json/oembed/',
  '/xmlrpc.php',
  'recaptcha/api.js'
];

await fs.rm(outputDir, { recursive: true, force: true });

await scrape({
  urls,
  directory: outputDir,
  filenameGenerator: 'bySiteStructure',
  ignoreErrors: true,
  requestConcurrency: 8,
  request: {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    }
  },
  urlFilter: (resourceUrl) => {
    try {
      const parsed = new URL(resourceUrl);
      if (!allowedHosts.has(parsed.hostname)) {
        return false;
      }

      return !blockedPatterns.some((pattern) => resourceUrl.includes(pattern));
    } catch {
      return false;
    }
  }
});

await postProcessHtml(siteRoot);
await writeStaticEnhancements(siteRoot);

console.log(`Mirror saved to ${siteRoot}`);

async function postProcessHtml(rootDir) {
  const htmlFiles = await collectFiles(rootDir, '.html');

  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf8');
    const $ = cheerio.load(html, { decodeEntities: false });

    $('script[src*="googletagmanager.com"]').remove();
    $('script[id="google_gtagjs-js-after"]').remove();
    $('script[src*="smooth-scroll.js"]').remove();
    $('link[rel="alternate"]').remove();
    $('link[rel="dns-prefetch"][href*="googletagmanager.com"]').remove();
    $('link[rel="https://api.w.org/"]').remove();
    $('link[rel="EditURI"]').remove();
    $('meta[name="generator"]').remove();
    $('meta[name="msapplication-TileImage"]').each((_, meta) => {
      const content = $(meta).attr('content');
      if (content) {
        $(meta).attr('content', rewriteInternalValue(content));
      }
    });

    $('[href], [src], [srcset], [poster], [data-url]').each((_, element) => {
      for (const attribute of ['href', 'src', 'srcset', 'poster', 'data-url']) {
        const value = $(element).attr(attribute);
        if (!value) {
          continue;
        }

        $(element).attr(attribute, rewriteInternalValue(value));
      }
    });

    $('form').each((_, form) => {
      const className = $(form).attr('class') || '';
      const formId = $(form).attr('id') || '';
      const action = $(form).attr('action') || '';
      const isWpForm =
        className.includes('wpforms-form') ||
        formId.startsWith('wpforms-form') ||
        action.includes('/wp-json/') ||
        action.includes('wpforms');

      if (isWpForm) {
        $(form).attr('action', '#');
        $(form).attr('data-static-form', 'true');
      }

      if (className.includes('search-form')) {
        $(form).attr('action', '/');
      }
    });

    if ($('head').length) {
      $('head').append('\n<link rel="stylesheet" href="/static/overrides.css">\n');
    }

    if ($('body').length) {
      $('body').append('\n<script src="/static/site.js" defer></script>\n');
    }

    await fs.writeFile(file, $.html(), 'utf8');
  }
}

async function writeStaticEnhancements(rootDir) {
  const staticDir = path.join(rootDir, 'static');
  await fs.mkdir(staticDir, { recursive: true });

  const script = `document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('static-mirror-ready');

  document.querySelectorAll('form[data-static-form="true"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const noticeId = 'static-form-notice';
      let notice = document.getElementById(noticeId);

      if (!notice) {
        notice = document.createElement('p');
        notice.id = noticeId;
        notice.textContent = 'This static migration preserves the current UI. Form delivery should be connected to a secure service such as Resend, Formspree, or a serverless endpoint.';
        notice.style.marginTop = '16px';
        notice.style.color = '#d84156';
        notice.style.fontWeight = '600';
        form.appendChild(notice);
      }
    });
  });
});`;

  const stylesheet = `@import url("https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Cormorant+Garamond:wght@500;600;700&display=swap");

:root {
  --bull-body-font: "Manrope", sans-serif;
  --bull-display-font: "Cormorant Garamond", serif;
  --bull-copy-color: #615954;
  --bull-heading-color: #121110;
  --bull-accent-color: #d84156;
}

html {
  scroll-behavior: smooth;
}

html.lenis,
html.lenis body {
  height: auto;
}

html.static-mirror-ready,
html.static-mirror-ready body {
  scroll-behavior: smooth;
}

body,
input,
textarea,
select,
button,
.button,
.more-link,
.top-bar,
.nav-menu,
.entry-meta,
label,
.site-info,
.widget-title,
.elementor-button,
.wpforms-field-label,
.wpforms-submit {
  font-family: var(--bull-body-font) !important;
}

h1,
h2,
h3,
.entry-title,
.slider-box .entry-title,
.link-box .entry-title,
.bdt-title-tag,
.qodef-m-title,
.elementor-heading-title {
  font-family: var(--bull-display-font) !important;
  color: var(--bull-heading-color);
  letter-spacing: -0.02em;
  text-wrap: balance;
}

body {
  color: var(--bull-copy-color);
  text-rendering: optimizeLegibility;
}

p,
li,
.entry-content,
.bdt-slider-excerpt p,
.elementor-widget-text-editor,
.elementor-widget-text-editor p {
  font-size: 1.02rem;
  line-height: 1.8;
}

.bdt-title-tag,
.qodef-m-title {
  line-height: 0.95 !important;
}

.bdt-slider-excerpt {
  max-width: 720px;
}

.nav-menu > ul > li > a,
.elementor-button,
.wpforms-submit,
.more-link {
  font-weight: 700 !important;
  letter-spacing: 0.02em;
}

.elementor-button,
.wpforms-submit,
.more-link {
  border-radius: 999px !important;
  transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
}

.elementor-button:hover,
.wpforms-submit:hover,
.more-link:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 32px rgba(22, 14, 11, 0.12);
}

.site-header .site-title img {
  filter: saturate(0.98) contrast(1.02);
}

@media (min-width: 992px) {
  h1,
  .bdt-title-tag,
  .qodef-m-title {
    font-size: clamp(4rem, 7vw, 6.6rem) !important;
  }

  h2,
  .elementor-heading-title {
    font-size: clamp(1.8rem, 2.8vw, 3rem);
  }
}

@media (max-width: 991px) {
  h1,
  .bdt-title-tag,
  .qodef-m-title {
    font-size: clamp(2.8rem, 12vw, 4.4rem) !important;
    line-height: 0.98 !important;
  }

  p,
  li,
  .entry-content,
  .bdt-slider-excerpt p,
  .elementor-widget-text-editor,
  .elementor-widget-text-editor p {
    font-size: 0.98rem;
    line-height: 1.72;
  }
}`;

  await fs.writeFile(path.join(staticDir, 'site.js'), script, 'utf8');
  await fs.writeFile(path.join(staticDir, 'overrides.css'), stylesheet, 'utf8');
}

function rewriteInternalValue(value) {
  if (!value) {
    return value;
  }

  return value
    .replaceAll('https://bullcontainers.com', '')
    .replaceAll('http://bullcontainers.com', '')
    .replaceAll('https://www.bullcontainers.com', '')
    .replaceAll('//bullcontainers.com', '')
    .replaceAll('//www.bullcontainers.com', '');
}

async function collectFiles(rootDir, extension) {
  const files = [];
  const entries = await fs.readdir(rootDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(rootDir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath, extension)));
      continue;
    }

    if (entry.isFile() && fullPath.endsWith(extension)) {
      files.push(fullPath);
    }
  }

  return files;
}
