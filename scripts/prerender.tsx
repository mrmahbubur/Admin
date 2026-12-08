import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import {
  buildRobotsTxt,
  buildSitemapXml,
  collectKnownRoutes,
  injectRouteHeadMetadata,
} from '../src/utils/seoDocuments';
import { DEFAULT_SITE_URL } from '../src/utils/sitePaths';

const ROOT_DIR = path.resolve(process.cwd());
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const SITE_BASE_URL = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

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

  const routes = collectKnownRoutes();

  for (const route of routes) {
    const bodyHtml = ssrMod.renderRouteToHtml(route);
    const withHead = injectRouteHeadMetadata(templateHtml, route, SITE_BASE_URL, true);
    const fullHtml = withHead.replace(
      /<div id="root"><\/div>/,
      () => `<div id="root">${bodyHtml}</div>`
    );

    const targetDir =
      route === '/' ? DIST_DIR : path.join(DIST_DIR, ...route.split('/').filter(Boolean));
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), fullHtml, 'utf-8');
  }

  const sitemapXml = buildSitemapXml(SITE_BASE_URL);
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
