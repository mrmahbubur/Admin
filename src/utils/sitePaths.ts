export const DEFAULT_SITE_URL = 'https://mrmahbubur.github.io/Admin';

export const INTERNAL_ROUTES = [
  '/',
  '/websites/',
  '/services/',
  '/services/technical-admin/',
  '/services/iptv-plans/',
  '/guides/',
  '/guides/template/',
  '/about/',
  '/contact/',
  '/privacy/',
  '/terms/',
  '/disclosure/',
] as const;

export function normalizeRoutePath(rawPath: string): string {
  let clean = (rawPath || '/').split('?')[0].split('#')[0].trim();
  if (!clean) return '/';
  if (/^\/admin(\/|$)/i.test(clean)) {
    clean = clean.slice('/Admin'.length) || '/';
  }
  if (clean.endsWith('/index.html')) {
    clean = clean.slice(0, -'index.html'.length);
  }
  if (!clean.startsWith('/')) clean = `/${clean}`;
  if (clean !== '/' && !clean.endsWith('/')) clean = `${clean}/`;
  return clean;
}

export function getRouteDepth(routePath: string): number {
  const norm = normalizeRoutePath(routePath);
  if (norm === '/') return 0;
  return norm.split('/').filter(Boolean).length;
}

export function getPrefixForRoute(routePath: string): string {
  const depth = getRouteDepth(routePath);
  return depth === 0 ? './' : '../'.repeat(depth);
}

let ssrCurrentRoute = '/';

export function setSsrRouteContext(routePath: string): void {
  ssrCurrentRoute = normalizeRoutePath(routePath);
}

export function getClientBasePrefix(): string {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.mrsDepth;
    if (attr !== undefined && /^\d+$/.test(attr)) {
      const depth = parseInt(attr, 10);
      return depth === 0 ? './' : '../'.repeat(depth);
    }
    if (typeof window !== 'undefined') {
      return getPrefixForRoute(window.location.pathname);
    }
  }
  return getPrefixForRoute(ssrCurrentRoute);
}

export function resolvePublicAsset(assetPath: string, routeOverride?: string): string {
  const cleaned = String(assetPath || '').replace(/^\.?\//, '');
  if (!cleaned) return '';
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const prefix = routeOverride ? getPrefixForRoute(routeOverride) : getClientBasePrefix();
  return `${prefix}${cleaned}`;
}

export function resolveApiUrl(apiPath: string): string {
  const cleaned = String(apiPath || '').replace(/^\.?\//, '');
  return `${getClientBasePrefix()}${cleaned}`;
}

export function resolveInternalHref(targetRoute: string, currentRouteOverride?: string): string {
  const normTarget = normalizeRoutePath(targetRoute);
  const prefix = currentRouteOverride
    ? getPrefixForRoute(currentRouteOverride)
    : getClientBasePrefix();
  if (normTarget === '/') return prefix;
  return `${prefix}${normTarget.slice(1)}`;
}

export function resolveAbsoluteUrl(routePath: string, siteBaseUrl = DEFAULT_SITE_URL): string {
  const base = siteBaseUrl.replace(/\/$/, '');
  const norm = normalizeRoutePath(routePath);
  return norm === '/' ? `${base}/` : `${base}${norm}`;
}

export function readInitialRoutePath(): string {
  if (typeof document !== 'undefined') {
    const preset = document.documentElement.dataset.mrsRoute;
    if (preset) return normalizeRoutePath(preset);
  }
  if (typeof window !== 'undefined') {
    return normalizeRoutePath(window.location.pathname);
  }
  return '/';
}

export function getClientSiteBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const pathname = window.location.pathname || '/';
    if (/^\/admin(\/|$)/i.test(pathname)) {
      return `${window.location.origin}/Admin`;
    }
    return window.location.origin.replace(/\/$/, '');
  }
  return DEFAULT_SITE_URL;
}
