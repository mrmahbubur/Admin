import { MRS_SERVICES_CATALOG } from '../data/servicesCatalog';
import { CURATED_SITE_DETAILS } from '../data/siteDetailsData';
import { DATA_LAST_UPDATED_ISO, SERVICE_CATEGORY_ROUTES } from '../data/siteFacts';
import { getPageMeta } from './pageMeta';
import {
  DEFAULT_SITE_URL,
  getPrefixForRoute,
  getRouteDepth,
  normalizeRoutePath,
  resolveAbsoluteUrl,
} from './sitePaths';

export function escapeHtmlAttr(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeHtmlText(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function collectKnownRoutes(): string[] {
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

const KNOWN_ROUTES_SET = new Set(collectKnownRoutes());

export function isKnownRoute(rawPath: string): boolean {
  return KNOWN_ROUTES_SET.has(normalizeRoutePath(rawPath));
}

export function renderJsonLdBlocks(schemas: Record<string, unknown>[]): string {
  return schemas
    .map((schema) => {
      const json = JSON.stringify(schema).replace(/<\/script/gi, '<\\/script');
      return `    <script type="application/ld+json">${json}</script>`;
    })
    .join('\n');
}

export function injectRouteHeadMetadata(
  templateHtml: string,
  routePath: string,
  siteBaseUrl: string,
  rewriteDepthPrefixes = true
): string {
  const route = normalizeRoutePath(routePath);
  const depth = getRouteDepth(route);
  const prefix = getPrefixForRoute(route);
  const meta = getPageMeta(route, siteBaseUrl);

  let html = templateHtml;

  // Strip dev-only unbuilt branch fallback block if present
  html = html.replace(
    /<!-- MRS_RAW_ROOT_FALLBACK_START -->[\s\S]*?<!-- MRS_RAW_ROOT_FALLBACK_END -->\s*/g,
    ''
  );

  // Inject or update route and depth attributes onto <html>
  html = html.replace(/<html\s+([^>]*)>/i, (_m, attrs) => {
    const cleanedAttrs = String(attrs)
      .replace(/\s*data-mrs-route="[^"]*"/gi, '')
      .replace(/\s*data-mrs-depth="[^"]*"/gi, '')
      .trim();
    return `<html ${cleanedAttrs} data-mrs-route="${escapeHtmlAttr(meta.route)}" data-mrs-depth="${depth}">`;
  });

  if (rewriteDepthPrefixes && depth > 0) {
    html = html
      .replace(/href="\.\/(assets\/[^"]+)"/g, `href="${prefix}$1"`)
      .replace(/src="\.\/(assets\/[^"]+)"/g, `src="${prefix}$1"`)
      .replace(/href="\.\/(mrs_profile_avatar\.[^"]+)"/g, `href="${prefix}$1"`)
      .replace(/href="\.\/(site_logo\.svg)"/g, `href="${prefix}$1"`)
      .replace(/href="\.\/(site\.webmanifest)"/g, `href="${prefix}$1"`);
  }

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtmlText(meta.title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`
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

  const jsonLdHtml = renderJsonLdBlocks(meta.jsonLd);
  html = html.replace(
    /<!-- MRS_JSONLD_START -->[\s\S]*?<!-- MRS_JSONLD_END -->/,
    () => `<!-- MRS_JSONLD_START -->\n${jsonLdHtml}\n    <!-- MRS_JSONLD_END -->`
  );

  return html;
}

export function rewriteHtmlBaseUrl(html: string, targetBaseUrl: string): string {
  const cleanTarget = targetBaseUrl.replace(/\/$/, '');
  const cleanDefault = DEFAULT_SITE_URL.replace(/\/$/, '');
  if (!cleanTarget || cleanTarget === cleanDefault) {
    return html;
  }
  return html.split(cleanDefault).join(cleanTarget);
}

export function buildSitemapXml(siteBaseUrl: string): string {
  const cleanBase = siteBaseUrl.replace(/\/$/, '');
  const routes = collectKnownRoutes();

  const urls = routes
    .map((route) => {
      const loc = resolveAbsoluteUrl(route, cleanBase);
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

export function buildRobotsTxt(siteBaseUrl: string): string {
  const cleanBase = siteBaseUrl.replace(/\/$/, '');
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
    `Sitemap: ${cleanBase}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildNotFoundHtml(siteBaseUrl: string, missingPath: string): string {
  const cleanBase = siteBaseUrl.replace(/\/$/, '');
  const safePath = escapeHtmlText(missingPath || '/');
  return `<!doctype html>
<html lang="en" class="dark">
  <head>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-W6J5933Z"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-JEX3JZK5P5');
    </script>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Page Not Found (404) — M R S Hub</title>
    <meta name="robots" content="noindex, follow" />
    <meta name="description" content="The requested page could not be found inside the M R S hub. Return home or browse websites, remote IT services, and technical guides." />
    <meta name="mitgo-verification" content="bde3e1ee-d278-4109-83f9-7d478e6ff82b" />
  </head>
  <body style="margin:0;min-height:100vh;background:#070b14;color:#f1f5f9;font-family:'Plus Jakarta Sans',system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;">
    <main style="max-width:600px;width:100%;padding:32px;border-radius:16px;border:1px solid #1c273b;background:#0c121e;">
      <p style="margin:0 0 8px;font-family:monospace;font-size:13px;color:#38bdf8;">HTTP 404 · Not Found</p>
      <h1 style="margin:0 0 12px;font-size:2rem;line-height:1.15;">Page Not Found</h1>
      <p style="margin:0 0 24px;color:#94a3b8;line-height:1.6;">
        No page exists at <code>${safePath}</code> inside the M R S hub. Choose one of the verified sections below:
      </p>
      <nav aria-label="Recovery Navigation" style="display:flex;flex-wrap:wrap;gap:12px;">
        <a href="${escapeHtmlAttr(cleanBase)}/" style="padding:10px 16px;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;text-decoration:none;">Home Hub</a>
        <a href="${escapeHtmlAttr(cleanBase)}/websites/" style="padding:10px 16px;border-radius:8px;border:1px solid #1c273b;color:#f1f5f9;font-weight:600;text-decoration:none;">Websites Directory</a>
        <a href="${escapeHtmlAttr(cleanBase)}/services/" style="padding:10px 16px;border-radius:8px;border:1px solid #1c273b;color:#f1f5f9;font-weight:600;text-decoration:none;">All Services</a>
        <a href="${escapeHtmlAttr(cleanBase)}/guides/" style="padding:10px 16px;border-radius:8px;border:1px solid #1c273b;color:#f1f5f9;font-weight:600;text-decoration:none;">Guides</a>
        <a href="${escapeHtmlAttr(cleanBase)}/contact/" style="padding:10px 16px;border-radius:8px;border:1px solid #1c273b;color:#f1f5f9;font-weight:600;text-decoration:none;">Contact M R S</a>
      </nav>
    </main>
  </body>
</html>`;
}
