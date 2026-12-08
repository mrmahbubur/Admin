import { MRS_SERVICES_CATALOG } from '../data/servicesCatalog';
import { CURATED_SITE_DETAILS } from '../data/siteDetailsData';
import { GUIDE_TEMPLATE_SPEC } from '../data/guidesData';
import {
  DATA_LAST_UPDATED_ISO,
  ORGANIZATION_SAME_AS,
  SERVICE_CATEGORY_ROUTES,
  SITE_IDENTITY,
  getComputedSiteCounts,
} from '../data/siteFacts';
import { DEFAULT_SITE_URL, normalizeRoutePath, resolveAbsoluteUrl } from './sitePaths';
import type { CatalogServiceItem } from '../types';

export interface PageMetaPayload {
  route: string;
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogImage: string;
  robots: string;
  h1: string;
  jsonLd: Record<string, unknown>[];
}

const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function clampTitle(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  return `${clean.slice(0, 56).replace(/\s+\S*$/, '')} — M R S`.slice(0, 60);
}

function clampDescription(raw: string, fallbackSuffix: string): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length < 120) {
    clean = `${clean} ${fallbackSuffix}`.replace(/\s+/g, ' ').trim();
  }
  if (clean.length < 120) {
    clean = `${clean} Verified M R S portfolio, services directory, and documentation portal.`
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (clean.length <= 160) return clean;
  const cut = clean.slice(0, 157);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 110 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:]+$/, '')}.`;
}

export function getWebsiteSlugEntries() {
  return Object.entries(CURATED_SITE_DETAILS).map(([lookupKey, spec]) => ({
    lookupKey,
    spec,
  }));
}

export function findServiceByRoute(route: string): CatalogServiceItem | undefined {
  const norm = normalizeRoutePath(route);
  const m = norm.match(/^\/services\/([^/]+)\/$/);
  if (!m) return undefined;
  return MRS_SERVICES_CATALOG.find((s) => s.slug === m[1]);
}

export function findWebsiteByRoute(route: string) {
  const norm = normalizeRoutePath(route);
  const m = norm.match(/^\/websites\/([^/]+)\/$/);
  if (!m) return undefined;
  const entry = Object.entries(CURATED_SITE_DETAILS).find(([, spec]) => spec.slug === m[1]);
  if (!entry) return undefined;
  return { domainKey: entry[0], spec: entry[1] };
}

export function getPageMeta(rawRoute: string, siteBaseUrl = DEFAULT_SITE_URL): PageMetaPayload {
  const route = normalizeRoutePath(rawRoute);
  const canonicalUrl = resolveAbsoluteUrl(route, siteBaseUrl);
  const ogImage = `${siteBaseUrl.replace(/\/$/, '')}/og-image.png`;
  const counts = getComputedSiteCounts();

  const baseOrganization = {
    '@type': 'Organization',
    '@id': `${siteBaseUrl.replace(/\/$/, '')}/#organization`,
    name: SITE_IDENTITY.siteName,
    alternateName: 'Mrshahinx',
    url: resolveAbsoluteUrl('/', siteBaseUrl),
    logo: `${siteBaseUrl.replace(/\/$/, '')}/site_logo.svg`,
    image: ogImage,
    description: SITE_IDENTITY.homepageDescription,
    sameAs: [...ORGANIZATION_SAME_AS],
  };

  if (route === '/') {
    const title = clampTitle(SITE_IDENTITY.homepageTitle);
    const description = clampDescription(
      `Official M R S hub featuring ${counts.websitesCount} live web portals, ${counts.totalServices} IT, VA & CMS services, helpful technical guides, and verified credentials.`,
      'Explore live sites and services.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: SITE_IDENTITY.siteName,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          ...baseOrganization,
          foundingDate: String(SITE_IDENTITY.establishedYear),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: `${SITE_IDENTITY.siteName} Hub`,
          url: resolveAbsoluteUrl('/', siteBaseUrl),
          description,
          publisher: { '@id': `${siteBaseUrl.replace(/\/$/, '')}/#organization` },
        },
      ],
    };
  }

  if (route === '/websites/') {
    const title = clampTitle(`Official Websites Directory (${counts.websitesCount} Sites) — M R S`);
    const description = clampDescription(
      `Browse all ${counts.websitesCount} verified M R S websites and web apps, including IPTV streaming, app store downloads, encrypted chat, AI assistant, and charity tools.`,
      'View live portals.'
    );
    const items = Object.values(CURATED_SITE_DETAILS).map((spec, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: spec.category,
      url: resolveAbsoluteUrl(`/websites/${spec.slug}/`, siteBaseUrl),
    }));
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: `Official Websites Directory (${counts.websitesCount} Portals)`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Websites', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'M R S Official Websites Directory',
          numberOfItems: items.length,
          itemListElement: items,
        },
      ],
    };
  }

  const matchedSite = findWebsiteByRoute(route);
  if (matchedSite) {
    const { domainKey, spec } = matchedSite;
    const title = clampTitle(`${spec.category} (${domainKey}) — M R S`);
    const description = clampDescription(
      spec.description.length < 70 ? `${spec.description} — ${spec.overview}` : spec.description,
      `Explore ${spec.category} features, audience fit, and platform architecture in the M R S directory.`
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: `${spec.category} — ${domainKey}`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Websites', item: resolveAbsoluteUrl('/websites/', siteBaseUrl) },
            { '@type': 'ListItem', position: 3, name: domainKey, item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `${spec.category} — ${domainKey}`,
          description: spec.overview,
          url: canonicalUrl,
          image: ogImage,
          dateModified: DATA_LAST_UPDATED_ISO,
          mainEntity: {
            '@type': 'WebSite',
            name: spec.category,
            url: `https://${domainKey}`,
          },
          isPartOf: { '@type': 'WebSite', name: SITE_IDENTITY.siteName, url: resolveAbsoluteUrl('/', siteBaseUrl) },
        },
      ],
    };
  }

  if (route === '/services/') {
    const title = clampTitle(`All Digital & IT Services (${counts.totalServices}) — M R S`);
    const description = clampDescription(
      `Compare ${counts.totalServices} remote IT support, virtual assistance, CMS management, technical writing, ATS resume, and IPTV services with transparent USD and BDT rates.`,
      'Compare scopes.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: `M R S Services Catalog (${counts.totalServices} Services)`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Services', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'M R S Services Catalog',
          numberOfItems: MRS_SERVICES_CATALOG.length,
          itemListElement: MRS_SERVICES_CATALOG.map((svc, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: svc.name,
            url: resolveAbsoluteUrl(`/services/${svc.slug}/`, siteBaseUrl),
          })),
        },
      ],
    };
  }

  const catRoute = SERVICE_CATEGORY_ROUTES.find((c) => `/services/${c.slug}/` === route);
  if (catRoute) {
    const catServices = MRS_SERVICES_CATALOG.filter((s) => s.category === catRoute.category);
    const title = clampTitle(`${catRoute.name} (${catServices.length}) — M R S`);
    const description = clampDescription(
      catRoute.summary,
      `Includes transparent USD/BDT rates, deliverables, turnaround expectations, and direct request routing.`
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: `${catRoute.name} (${catServices.length} Services)`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Services', item: resolveAbsoluteUrl('/services/', siteBaseUrl) },
            { '@type': 'ListItem', position: 3, name: catRoute.name, item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: catRoute.name,
          numberOfItems: catServices.length,
          itemListElement: catServices.map((svc, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: svc.name,
            url: resolveAbsoluteUrl(`/services/${svc.slug}/`, siteBaseUrl),
          })),
        },
      ],
    };
  }

  const svc = findServiceByRoute(route);
  if (svc) {
    const catSlug = svc.category === 'M R S IPTV' ? 'iptv-plans' : 'technical-admin';
    const title = clampTitle(`${svc.name} (${svc.serviceId}) — M R S`);
    const description = clampDescription(
      `${svc.shortDescription} Rates: ${svc.rateUSD} (${svc.rateBDT}). Turnaround: ${svc.typicalTurnaround}.`,
      'Includes verified scope deliverables.'
    );
    const jsonLd: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
          { '@type': 'ListItem', position: 2, name: 'Services', item: resolveAbsoluteUrl('/services/', siteBaseUrl) },
          {
            '@type': 'ListItem',
            position: 3,
            name: svc.category,
            item: resolveAbsoluteUrl(`/services/${catSlug}/`, siteBaseUrl),
          },
          { '@type': 'ListItem', position: 4, name: svc.name, item: canonicalUrl },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        serviceType: svc.name,
        category: svc.category,
        name: svc.name,
        description: svc.shortDescription,
        provider: {
          '@type': 'Organization',
          '@id': `${siteBaseUrl.replace(/\/$/, '')}/#organization`,
          name: SITE_IDENTITY.siteName,
          url: resolveAbsoluteUrl('/', siteBaseUrl),
        },
        areaServed: 'Worldwide (Remote)',
        termsOfService: resolveAbsoluteUrl('/terms/', siteBaseUrl),
        mainEntityOfPage: canonicalUrl,
        url: canonicalUrl,
      },
    ];
    if (svc.faq && svc.faq.length > 0) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: svc.faq.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: { '@type': 'Answer', text: q.answer },
        })),
      });
    }
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: svc.name,
      jsonLd,
    };
  }

  if (route === '/guides/') {
    const title = clampTitle('Guides & Technical Resources — M R S');
    const description = clampDescription(
      'Practical technology guides directory, planned how-to topics, and a structured reusable tutorial template maintained by M R S.',
      'Explore documentation templates.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: 'Guides & Technical Resources',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Guides', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'M R S Guides & Technical Resources',
          description,
          url: canonicalUrl,
        },
      ],
    };
  }

  if (route === '/guides/template/') {
    const title = clampTitle('Reusable Technical Guide Template — M R S');
    const description = clampDescription(
      GUIDE_TEMPLATE_SPEC.description,
      'Includes structured steps, comparison table, author metadata, and experience placeholders.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'article',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: GUIDE_TEMPLATE_SPEC.title,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Guides', item: resolveAbsoluteUrl('/guides/', siteBaseUrl) },
            { '@type': 'ListItem', position: 3, name: 'Guide Template', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: GUIDE_TEMPLATE_SPEC.title,
          description: GUIDE_TEMPLATE_SPEC.description,
          author: { '@type': 'Organization', name: GUIDE_TEMPLATE_SPEC.authorName },
          datePublished: GUIDE_TEMPLATE_SPEC.publishedIso,
          dateModified: GUIDE_TEMPLATE_SPEC.updatedIso,
          image: ogImage,
          mainEntityOfPage: canonicalUrl,
        },
      ],
    };
  }

  if (route === '/about/') {
    const title = clampTitle('About M R S — Credentials, Background & Mission');
    const description = clampDescription(
      `Learn who operates M R S, why our remote IT support and web directory hub exists, and our certified 360-hour computer systems background since ${SITE_IDENTITY.establishedYear}.`,
      'View verified credentials.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: 'About M R S & Verified Credentials',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'About', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'About M R S',
          description,
          url: canonicalUrl,
          mainEntity: { '@id': `${siteBaseUrl.replace(/\/$/, '')}/#organization` },
        },
        {
          '@context': 'https://schema.org',
          ...baseOrganization,
          foundingDate: String(SITE_IDENTITY.establishedYear),
        },
      ],
    };
  }

  if (route === '/contact/') {
    const title = clampTitle('Contact M R S — Inquiries, Booking & Channels');
    const description = clampDescription(
      'Reach M R S via the direct inquiry form, schedule a remote session on Calendly, submit a request on mrs-services.ai.studio, or connect on verified profiles.',
      'Global remote support.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: 'Contact M R S',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Contact', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact M R S',
          description,
          url: canonicalUrl,
          mainEntity: {
            '@id': `${siteBaseUrl.replace(/\/$/, '')}/#organization`,
            '@type': 'Organization',
            name: SITE_IDENTITY.siteName,
            sameAs: [...ORGANIZATION_SAME_AS],
          },
        },
      ],
    };
  }

  if (route === '/privacy/') {
    const title = clampTitle('Privacy Policy — M R S Digital Hub');
    const description = clampDescription(
      'Plain-language Privacy Policy for the M R S website covering inquiry data handling, browser theme storage, Google Analytics/Tag Manager, and external links.',
      'Transparent data practices.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: 'Privacy Policy',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Privacy Policy', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Privacy Policy — M R S',
          description,
          url: canonicalUrl,
          dateModified: DATA_LAST_UPDATED_ISO,
        },
      ],
    };
  }

  if (route === '/terms/') {
    const title = clampTitle('Terms of Service — M R S Digital Hub');
    const description = clampDescription(
      'Terms of Service governing usage of the M R S hub, service scope agreements, revision policies, turnaround estimates, and acceptable API usage.',
      'Clear plain-language terms.'
    );
    return {
      route,
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: 'Terms of Service',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Terms of Service', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Terms of Service — M R S',
          description,
          url: canonicalUrl,
          dateModified: DATA_LAST_UPDATED_ISO,
        },
      ],
    };
  }

  if (route === '/disclosure/') {
    const title = clampTitle('Affiliate & Advertising Disclosure — M R S');
    const description = clampDescription(
      `Transparency disclosure explaining how ${counts.totalPartnerPlacements} affiliate banners and sponsored partner links operate across M R S portals with rel="sponsored noopener".`,
      'Independent recommendations.'
    );
    return {
      route: '/disclosure/',
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      robots: DEFAULT_ROBOTS,
      h1: 'Affiliate & Advertising Disclosure',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: resolveAbsoluteUrl('/', siteBaseUrl) },
            { '@type': 'ListItem', position: 2, name: 'Affiliate Disclosure', item: canonicalUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Affiliate & Advertising Disclosure — M R S',
          description,
          url: canonicalUrl,
          dateModified: DATA_LAST_UPDATED_ISO,
        },
      ],
    };
  }

  const notFoundTitle = clampTitle('Page Not Found (404) — M R S Hub');
  const notFoundDesc = clampDescription(
    'The requested page could not be found inside the M R S digital hub. Explore our websites directory, remote IT services, technical guides, or contact desk.',
    'Return to M R S.'
  );
  return {
    route,
    title: notFoundTitle,
    description: notFoundDesc,
    canonicalUrl: resolveAbsoluteUrl('/', siteBaseUrl),
    ogType: 'website',
    ogImage,
    robots: 'noindex, follow',
    h1: 'Page Not Found (404)',
    jsonLd: [],
  };
}
