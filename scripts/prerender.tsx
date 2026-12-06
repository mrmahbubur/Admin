import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { MRS_SERVICES_CATALOG } from '../src/data/servicesCatalog';
import { CURATED_SITE_DETAILS } from '../src/data/siteDetailsData';
import { DATA_LAST_UPDATED_ISO, SERVICE_CATEGORY_ROUTES } from '../src/data/siteFacts';
import { getPageMeta } from '../src/utils/pageMeta';
import {
  DEFAULT_SITE_URL,
  getPrefixForRoute,
  getRouteDepth,
  normalizeRoutePath,
  resolveAbsoluteUrl,
} from '../src/utils/sitePaths';

const ROOT_DIR = path.resolve(process.cwd());
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const SITE_BASE_URL = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

function escapeHtmlAttr(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function collectAllRoutes(): string[] {
  const routes = new Set<string>([
    '/',
    '/websites/',
    '/services/',
    '/guides/',
    '/guides/template/',
    '/about/',
    '/contact/',
    '/privacy/',
    '/terms/',
    '/disclosure/',
  ]);

  for (const cat of SERVICE_CATEGORY_ROUTES) {
    routes.add(`/services/${cat.slug}/`);
  }

  for (const spec of Object.values(CURATED_SITE_DETAILS)) {
    if (spec.slug) {
      routes.add(`/websites/${spec.slug}/`);
    }
  }

  for (const svc of MRS_SERVICES_CATALOG) {
    if (svc.slug) {
      routes.add(`/services/${svc.slug}/`);
    }
  }

  return Array.from(routes).map((r) => normalizeRoutePath(r));
}

function renderJsonLdBlocks(schemas: Record<string, unknown>[]): string {
  return schemas
    .map((schema) => {
      const json = JSON.stringify(schema).replace(/<\/script/gi, '<\\/script');
      return `    <script type="application/ld+json">${json}</script>`;
    })
    .join('\n');
}

function buildPageHtml(
  templateHtml: string,
  route: string,
  renderedBodyHtml: string,
  siteBaseUrl: string
): string {
  const depth = getRouteDepth(route);
  const prefix = getPrefixForRoute(route);
  const meta = getPageMeta(route, siteBaseUrl);

  let html = templateHtml;

  // Strip dev-only unbuilt branch fallback block from built output
  html = html.replace(
    /<!-- MRS_RAW_ROOT_FALLBACK_START -->[\s\S]*?<!-- MRS_RAW_ROOT_FALLBACK_END -->\s*/g,
    ''
  );

  // Inject route and depth attributes onto <html>
  html = html.replace(
    /<html\s+([^>]*)>/i,
    (_m, attrs) =>
      `<html ${attrs.trim()} data-mrs-route="${escapeHtmlAttr(meta.route)}" data-mrs-depth="${depth}">`
  );

  // Rewrite depth-relative head assets and chunk scripts for nested routes (/websites/, /services/<slug>/, etc.)
  if (depth > 0) {
    html = html
      .replace(/href="\.\/(assets\/[^"]+)"/g, `href="${prefix}$1"`)
      .replace(/src="\.\/(assets\/[^"]+)"/g, `src="${prefix}$1"`)
      .replace(/href="\.\/(mrs_profile_avatar\.[^"]+)"/g, `href="${prefix}$1"`)
      .replace(/href="\.\/(site_logo\.svg)"/g, `href="${prefix}$1"`);
  }

  // Update <title>, <meta>, canonical, OG & Twitter tags
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtmlText(meta.title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    () => `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  // Replace JSON-LD block
  const jsonLdHtml = renderJsonLdBlocks(meta.jsonLd);
  html = html.replace(
    /<!-- MRS_JSONLD_START -->[\s\S]*?<!-- MRS_JSONLD_END -->/,
    () => `<!-- MRS_JSONLD_START -->\n${jsonLdHtml}\n    <!-- MRS_JSONLD_END -->`
  );

  // Inject SSR HTML inside <div id="root"></div> safely using function replacer
  html = html.replace(
    /<div id="root"><\/div>/,
    () => `<div id="root">${renderedBodyHtml}</div>`
  );

  return html;
}

function buildSitemapXml(routes: string[], siteBaseUrl: string): string {
  const urls = routes
    .map((route) => {
      const loc = resolveAbsoluteUrl(route, siteBaseUrl);
      const priority =
        route === '/'
          ? '1.0'
          : route === '/websites/' || route === '/services/'
            ? '0.9'
            : route.startsWith('/services/') || route.startsWith('/websites/')
              ? '0.8'
              : route.startsWith('/guides/')
                ? '0.7'
                : '0.6';
      return [
        '  <url>',
        `    <loc>${escapeHtmlText(loc)}</loc>`,
        `    <lastmod>${DATA_LAST_UPDATED_ISO}</lastmod>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

function buildRobotsTxt(siteBaseUrl: string): string {
  return [
    '# M R S Robots Policy',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /data/',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    `Sitemap: ${siteBaseUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

async function run() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const ssrEntryPath = path.join(DIST_SSR_DIR, 'entry-server.js');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built dist/index.html at ${templatePath}`);
  }
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(`Missing SSR bundle at ${ssrEntryPath}`);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  const ssrMod = (await import(pathToFileURL(ssrEntryPath).href)) as {
    renderRouteToHtml: (route: string) => string;
  };

  if (typeof ssrMod.renderRouteToHtml !== 'function') {
    throw new Error('SSR entry-server module does not export renderRouteToHtml');
  }

  const routes = collectAllRoutes();

  for (const route of routes) {
    const bodyHtml = ssrMod.renderRouteToHtml(route);
    const fullHtml = buildPageHtml(templateHtml, route, bodyHtml, SITE_BASE_URL);

    const targetDir =
      route === '/' ? DIST_DIR : path.join(DIST_DIR, ...route.split('/').filter(Boolean));
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), fullHtml, 'utf-8');
  }

  const sitemapXml = buildSitemapXml(routes, SITE_BASE_URL);
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  const robotsTxt = buildRobotsTxt(SITE_BASE_URL);
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8');

  // Remove temporary SSR bundle
  fs.rmSync(DIST_SSR_DIR, { recursive: true, force: true });

  console.log(
    `[Prerender] Generated ${routes.length} static route HTML pages, sitemap.xml, and robots.txt for ${SITE_BASE_URL}`
  );
}

run().catch((err) => {
  console.error('[Prerender Error]', err);
  process.exit(1);
});
