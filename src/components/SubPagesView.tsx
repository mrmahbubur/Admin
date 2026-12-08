import React from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { MRS_SERVICES_CATALOG } from '../data/servicesCatalog';
import { DISPLAY_BANNER_ADS } from '../data/displayAdsData';
import { SPONSOR_ADS_LINKS } from '../data/sponsorsData';
import { GUIDE_TEMPLATE_SPEC, PLANNED_GUIDE_TOPICS } from '../data/guidesData';
import { resolveWebsiteImage } from '../data/mediaAssets';
import {
  AFFILIATE_DISCLOSURE_SHORT,
  DATA_LAST_UPDATED_LABEL,
  SITE_IDENTITY,
  SERVICE_CATEGORY_ROUTES,
  VERIFIED_SOCIAL_PROFILES,
  getComputedSiteCounts,
} from '../data/siteFacts';
import { findServiceByRoute, findWebsiteByRoute } from '../utils/pageMeta';
import { resolveInternalHref, resolvePublicAsset } from '../utils/sitePaths';
import { ContactSection } from './ContactSection';

interface SubPagesViewProps {
  route: string;
  onNavigate?: (targetRoute: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

function Breadcrumbs({
  items,
  currentRoute,
  onNavigate,
}: {
  items: { label: string; route?: string }[];
  currentRoute: string;
  onNavigate?: SubPagesViewProps['onNavigate'];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-[12.5px] font-mono text-[#64748b] dark:text-[#94a3b8]">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, idx) => (
          <li key={item.label} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.route ? (
              <a
                href={resolveInternalHref(item.route, currentRoute)}
                onClick={(e) => onNavigate?.(item.route!, e)}
                className="hover:text-[#2563eb] dark:hover:text-[#38bdf8] hover:underline underline-offset-4"
              >
                {item.label}
              </a>
            ) : (
              <span className="text-[#0f172a] dark:text-white font-semibold">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export const SubPagesView: React.FC<SubPagesViewProps> = ({ route, onNavigate }) => {
  const { adminProfile, websites, yearly } = useStudio();
  const counts = getComputedSiteCounts();

  const makeNavProps = (targetRoute: string) => ({
    href: resolveInternalHref(targetRoute, route),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => onNavigate?.(targetRoute, e),
  });

  // 1. ALL WEBSITES DIRECTORY (/websites/)
  if (route === '/websites/') {
    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[{ label: 'Home', route: '/' }, { label: 'Websites Directory' }]}
            />
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight text-balance">
              Official Websites Directory ({websites.length} Portals)
            </h1>
            <p className="text-[16px] text-[#475569] dark:text-[#94a3b8] leading-relaxed max-w-3xl">
              {SITE_IDENTITY.siteName} operates {websites.length} specialized digital platforms covering remote IT support services, live media streaming, official software downloads, encrypted communication, AI productivity tools, curated e-commerce, and free community aid.
            </p>
            <div className="text-[12.5px] font-mono tabular-nums text-[#64748b] dark:text-[#94a3b8]">
              <span>Last updated: {DATA_LAST_UPDATED_LABEL}</span>
              <span aria-hidden="true"> · </span>
              <span>{websites.length} Verified Portals</span>
            </div>
          </div>

          <section aria-labelledby="websites-table-heading" className="space-y-4">
            <h2 id="websites-table-heading" className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Quick Platform Comparison Table
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#dbe3ee] dark:border-[#1c273b] text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-3.5 px-4">Portal</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Audience</th>
                    <th className="py-3.5 px-4">Dossier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dbe3ee] dark:divide-[#1c273b]">
                  {websites.map((site) => (
                    <tr key={site.id} className="hover:bg-[#f8fbff] dark:hover:bg-[#111a2b]/50">
                      <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#2563eb] dark:hover:text-[#38bdf8] inline-flex items-center gap-1"
                        >
                          <span>{site.name}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">{site.category}</td>
                      <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">{site.audience}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {site.slug ? (
                          <a
                            {...makeNavProps(`/websites/${site.slug}/`)}
                            className="font-semibold text-[#2563eb] dark:text-[#38bdf8] hover:underline"
                          >
                            Read {site.name} Dossier
                          </a>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="websites-cards-heading" className="space-y-6">
            <h2 id="websites-cards-heading" className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              All {websites.length} Portals — Full Overviews &amp; Architecture
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {websites.map((site, idx) => (
                <article
                  key={site.id}
                  className="p-6 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[12px] font-mono tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                      <span className="text-[#2563eb] dark:text-[#38bdf8] font-semibold">
                        {String(idx + 1).padStart(2, '0')} · {site.category}
                      </span>
                      <span>{site.domain}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                      {site.name}
                    </h3>
                    <p className="text-[14px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                      {site.overview || site.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#dbe3ee] dark:border-[#1c273b] flex flex-wrap items-center justify-between gap-3">
                    {site.slug && (
                      <a
                        {...makeNavProps(`/websites/${site.slug}/`)}
                        className="text-[13px] font-semibold text-[#2563eb] dark:text-[#38bdf8] hover:underline"
                      >
                        View {site.name} Dossier
                      </a>
                    )}
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[13px] font-bold"
                    >
                      <span>Visit {site.name}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // 2. INDIVIDUAL WEBSITE DOSSIER (/websites/<slug>/)
  const matchedSiteEntry = findWebsiteByRoute(route);
  if (matchedSiteEntry) {
    const liveSite =
      websites.find((w) => w.slug === matchedSiteEntry.spec.slug) ||
      websites.find((w) => w.url.toLowerCase().includes(matchedSiteEntry.domainKey));
    const spec = matchedSiteEntry.spec;
    const siteName = liveSite?.name || spec.category;
    const siteUrl = liveSite?.url || `https://${matchedSiteEntry.domainKey}`;
    const imgSrc = resolveWebsiteImage(liveSite?.imageKey || spec.imageKey);

    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[
                { label: 'Home', route: '/' },
                { label: 'Websites', route: '/websites/' },
                { label: siteName },
              ]}
            />
            <div className="text-[12.5px] font-mono text-[#2563eb] dark:text-[#38bdf8] font-semibold">
              {spec.category} · {matchedSiteEntry.domainKey}
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight text-balance">
              {siteName} — Official Platform Dossier
            </h1>
            <p className="text-[16px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {spec.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[13.5px] font-bold"
              >
                <span>Open Official Website ({siteName})</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                {...makeNavProps('/websites/')}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>All {websites.length} Websites</span>
              </a>
            </div>
            <div className="text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
              Last updated: {DATA_LAST_UPDATED_LABEL}
            </div>
          </div>

          <figure className="rounded-2xl overflow-hidden border border-[#dbe3ee] dark:border-[#1c273b] bg-[#070b14]">
            <img
              src={imgSrc}
              alt={`${siteName} official platform visual preview`}
              width={1376}
              height={768}
              loading="lazy"
              className="w-full h-auto object-cover"
            />
          </figure>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Direct Overview &amp; Target Audience
            </h2>
            <p className="text-[15px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {spec.overview}
            </p>
            <p className="text-[14.5px] text-[#0f172a] dark:text-[#e2e8f0]">
              <strong>Who it is for:</strong> {spec.audience}
            </p>
          </section>

          <section className="space-y-4 pt-6 border-t border-[#dbe3ee] dark:border-[#1c273b]">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Key Capabilities &amp; Technical Architecture
            </h2>
            <ul className="space-y-2.5">
              {spec.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-[14.5px] text-[#1e293b] dark:text-[#cbd5e1]">
                  <Check className="w-4 h-4 text-[#2563eb] dark:text-[#38bdf8] shrink-0 mt-1" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <p className="text-[13px] font-mono text-[#2563eb] dark:text-[#38bdf8]">
              Stack &amp; Focus: {spec.techHighlights.join(' · ')}
            </p>
          </section>

          <section className="p-6 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
              Operator Notes
            </h2>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              [ADD YOUR OWN EXPERIENCE HERE: summarize real updates, screenshots, or practical usage tips from managing {siteName}.]
            </p>
          </section>
        </div>
      </div>
    );
  }

  // 3. ALL SERVICES OR CATEGORY DIRECTORY (/services/, /services/technical-admin/, /services/iptv-plans/)
  const matchedCat = SERVICE_CATEGORY_ROUTES.find((c) => `/services/${c.slug}/` === route);
  if (route === '/services/' || matchedCat) {
    const displayedServices = matchedCat
      ? MRS_SERVICES_CATALOG.filter((s) => s.category === matchedCat.category)
      : MRS_SERVICES_CATALOG;

    const heading = matchedCat
      ? `${matchedCat.name} (${displayedServices.length})`
      : `M R S Digital & IT Services (${MRS_SERVICES_CATALOG.length})`;

    const summary = matchedCat
      ? matchedCat.summary
      : `Browse all ${MRS_SERVICES_CATALOG.length} remote technical, administrative, web management, writing, design, and streaming setup services offered by M R S with transparent USD and BDT rates.`;

    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={
                matchedCat
                  ? [
                      { label: 'Home', route: '/' },
                      { label: 'Services', route: '/services/' },
                      { label: matchedCat.name },
                    ]
                  : [{ label: 'Home', route: '/' }, { label: 'Services' }]
              }
            />
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight text-balance">
              {heading}
            </h1>
            <p className="text-[16px] text-[#475569] dark:text-[#94a3b8] leading-relaxed max-w-3xl">
              {summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] font-mono tabular-nums text-[#64748b] dark:text-[#94a3b8]">
              <span>Last updated: {DATA_LAST_UPDATED_LABEL}</span>
              <span aria-hidden="true">·</span>
              <span>{displayedServices.length} Services Listed</span>
              <span aria-hidden="true">·</span>
              <a
                href={SITE_IDENTITY.servicesPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563eb] dark:text-[#38bdf8] hover:underline"
              >
                Open Services Portal
              </a>
            </div>

            <nav aria-label="Service Categories" className="flex flex-wrap items-center gap-3 pt-2 text-[13.5px] font-semibold">
              <a
                {...makeNavProps('/services/')}
                className={`px-3.5 py-2 rounded-lg border ${
                  route === '/services/'
                    ? 'bg-[#2563eb] text-white border-[#2563eb]'
                    : 'bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-white border-[#dbe3ee] dark:border-[#1c273b]'
                }`}
              >
                All Services ({counts.totalServices})
              </a>
              {SERVICE_CATEGORY_ROUTES.map((cat) => {
                const active = route === `/services/${cat.slug}/`;
                const count = MRS_SERVICES_CATALOG.filter((s) => s.category === cat.category).length;
                return (
                  <a
                    key={cat.slug}
                    {...makeNavProps(`/services/${cat.slug}/`)}
                    className={`px-3.5 py-2 rounded-lg border ${
                      active
                        ? 'bg-[#2563eb] text-white border-[#2563eb]'
                        : 'bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-white border-[#dbe3ee] dark:border-[#1c273b]'
                    }`}
                  >
                    {cat.name} ({count})
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Direct Answer & How to Choose */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Who It Is For &amp; How to Choose
            </h2>
            <p className="text-[15px] text-[#475569] dark:text-[#94a3b8] leading-relaxed max-w-3xl">
              {matchedCat
                ? matchedCat.howToChoose
                : 'Choose Technical & Admin Services for business operations, software troubleshooting, website management, resume writing, and AI workflows. Choose IPTV Streaming Plans for guided multi-device live channel activation.'}
            </p>
            <p className="text-[14px] text-[#64748b] dark:text-[#94a3b8]">
              [ADD YOUR OWN EXPERIENCE HERE: add specific case benchmarks or turnaround notes from recent remote client engagements.]
            </p>
          </section>

          {/* Service Comparison Table */}
          <section aria-labelledby="services-compare-heading" className="space-y-4">
            <h2 id="services-compare-heading" className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Service Rates &amp; Turnaround Comparison
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#dbe3ee] dark:border-[#1c273b] text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-3.5 px-4">Code</th>
                    <th className="py-3.5 px-4">Service Name</th>
                    <th className="py-3.5 px-4">Rate (USD)</th>
                    <th className="py-3.5 px-4">Rate (BDT)</th>
                    <th className="py-3.5 px-4">Turnaround</th>
                    <th className="py-3.5 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dbe3ee] dark:divide-[#1c273b] tabular-nums">
                  {displayedServices.map((svc) => (
                    <tr key={svc.id} className="hover:bg-[#f8fbff] dark:hover:bg-[#111a2b]/50">
                      <td className="py-3.5 px-4 font-mono text-[#64748b] dark:text-[#94a3b8]">{svc.serviceId}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">{svc.name}</td>
                      <td className="py-3.5 px-4 font-mono text-[#2563eb] dark:text-[#38bdf8]">{svc.rateUSD}</td>
                      <td className="py-3.5 px-4 font-mono text-[#475569] dark:text-[#94a3b8]">{svc.rateBDT}</td>
                      <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">{svc.typicalTurnaround}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <a
                          {...makeNavProps(`/services/${svc.slug}/`)}
                          className="font-semibold text-[#2563eb] dark:text-[#38bdf8] hover:underline"
                        >
                          View {svc.name}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Cards Grid */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Individual Service Pages
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedServices.map((svc) => (
                <article
                  key={svc.id}
                  className="p-6 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-2 text-[12px] font-mono tabular-nums">
                      <span className="text-[#64748b] dark:text-[#94a3b8]">{svc.serviceId}</span>
                      <span className="font-bold text-[#2563eb] dark:text-[#38bdf8]">{svc.rateUSD}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
                      {svc.name}
                    </h3>
                    <p className="text-[13.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                      {svc.shortDescription}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#dbe3ee] dark:border-[#1c273b] flex items-center justify-between gap-2">
                    <a
                      {...makeNavProps(`/services/${svc.slug}/`)}
                      className="text-[13px] font-semibold text-[#2563eb] dark:text-[#38bdf8] hover:underline"
                    >
                      Read Scope &amp; FAQ
                    </a>
                    <a
                      href={svc.requestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[12.5px] font-bold"
                    >
                      <span>Request</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // 4. INDIVIDUAL SERVICE DETAIL PAGE (/services/<slug>/)
  const matchedService = findServiceByRoute(route);
  if (matchedService) {
    const catRouteSlug = matchedService.category === 'M R S IPTV' ? 'iptv-plans' : 'technical-admin';
    const catLabel = matchedService.category === 'M R S IPTV' ? 'IPTV Streaming Plans' : 'Technical & Admin Services';
    const relatedServices = MRS_SERVICES_CATALOG.filter(
      (s) => s.id !== matchedService.id && s.category === matchedService.category
    ).slice(0, 3);

    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[
                { label: 'Home', route: '/' },
                { label: 'Services', route: '/services/' },
                { label: catLabel, route: `/services/${catRouteSlug}/` },
                { label: matchedService.name },
              ]}
            />
            <div className="text-[12.5px] font-mono text-[#2563eb] dark:text-[#38bdf8] font-semibold tabular-nums">
              {matchedService.serviceId} · {matchedService.category} · {matchedService.rateUSD} ({matchedService.rateBDT})
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight text-balance">
              {matchedService.name}
            </h1>
            <p className="text-[16.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {matchedService.shortDescription} Delivery typically completes within {matchedService.typicalTurnaround}, backed by {matchedService.guarantee}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={matchedService.requestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[13.5px] font-bold"
              >
                <span>Request {matchedService.name}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                {...makeNavProps('/services/')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] text-[13px] font-semibold text-[#0f172a] dark:text-white"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>All {counts.totalServices} Services</span>
              </a>
            </div>
            <div className="text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8] tabular-nums">
              Last updated: {DATA_LAST_UPDATED_LABEL} · Deposit: {matchedService.depositPercent}% · Revisions:{' '}
              {matchedService.revisionsIncluded > 0 ? matchedService.revisionsIncluded : 'Guided setup support'}
            </div>
          </div>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Who This Service Is For &amp; Deliverables
            </h2>
            <ul className="space-y-2.5">
              {matchedService.inclusions.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#1e293b] dark:text-[#cbd5e1]">
                  <Check className="w-4 h-4 text-[#2563eb] dark:text-[#38bdf8] shrink-0 mt-1" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Scope, Prerequisites &amp; Exclusions Table
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#dbe3ee] dark:border-[#1c273b] text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-3.5 px-4">Item</th>
                    <th className="py-3.5 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dbe3ee] dark:divide-[#1c273b] tabular-nums">
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">Pricing</td>
                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">
                      {matchedService.rateUSD} ({matchedService.rateBDT}) — {matchedService.priceType}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">Typical Turnaround</td>
                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#2563eb] dark:text-[#38bdf8]" aria-hidden="true" />
                        <span>{matchedService.typicalTurnaround}</span>
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">Required from Client</td>
                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">
                      {matchedService.clientMustProvide.join('; ')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">Not Included</td>
                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">
                      {matchedService.notIncluded.join('; ')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {matchedService.faq && matchedService.faq.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {matchedService.faq.map((q) => (
                  <article
                    key={q.question}
                    className="p-5 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] space-y-1.5"
                  >
                    <h3 className="font-semibold text-[15px] text-[#0f172a] dark:text-white">{q.question}</h3>
                    <p className="text-[14px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">{q.answer}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="p-6 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
              First-Hand Case Notes Placeholder
            </h2>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              [ADD YOUR OWN EXPERIENCE HERE: add real tools tested, time saved, or screenshots from your own {matchedService.name} projects.]
            </p>
          </section>

          {relatedServices.length > 0 && (
            <section className="space-y-4 pt-6 border-t border-[#dbe3ee] dark:border-[#1c273b]">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                Related Services in {catLabel}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedServices.map((relSvc) => (
                  <a
                    key={relSvc.id}
                    {...makeNavProps(`/services/${relSvc.slug}/`)}
                    className="p-4 rounded-xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] hover:border-[#2563eb] dark:hover:border-[#38bdf8] space-y-1"
                  >
                    <div className="text-[11.5px] font-mono text-[#2563eb] dark:text-[#38bdf8]">{relSvc.rateUSD}</div>
                    <div className="font-semibold text-[14.5px] text-[#0f172a] dark:text-white">{relSvc.name}</div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  // 5. GUIDES DIRECTORY (/guides/)
  if (route === '/guides/') {
    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[{ label: 'Home', route: '/' }, { label: 'Guides' }]}
            />
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight text-balance">
              Guides &amp; Technical Resources
            </h1>
            <p className="text-[16px] text-[#475569] dark:text-[#94a3b8] leading-relaxed max-w-2xl">
              Original troubleshooting guides, workflow checklists, and authoring templates curated by {SITE_IDENTITY.siteName}. We publish only verified steps and clearly mark template slots awaiting first-hand documentation.
            </p>
            <div className="text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
              Last updated: {DATA_LAST_UPDATED_LABEL} · Author: {SITE_IDENTITY.siteName}
            </div>
          </div>

          <section className="p-6 sm:p-8 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] space-y-4">
            <div className="text-[12px] font-mono font-semibold text-[#2563eb] dark:text-[#38bdf8]">
              Reusable Authoring Standard
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              {GUIDE_TEMPLATE_SPEC.title}
            </h2>
            <p className="text-[14.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {GUIDE_TEMPLATE_SPEC.description} Includes structured HTML headings, direct answer slot, comparison table, author metadata, published/updated timestamps, and image placeholders.
            </p>
            <a
              {...makeNavProps('/guides/template/')}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[13.5px] font-bold"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Open Reusable Guide Template</span>
            </a>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Upcoming Documentation Topics
            </h2>
            <p className="text-[14px] text-[#64748b] dark:text-[#94a3b8]">
              [ADD YOUR OWN EXPERIENCE HERE: replace any planned topic below with a published static guide once written with your own screenshots and tested steps.]
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PLANNED_GUIDE_TOPICS.map((topic) => (
                <article
                  key={topic.title}
                  className="p-5 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="text-[12px] font-mono text-[#2563eb] dark:text-[#38bdf8]">{topic.category}</div>
                    <h3 className="font-display text-lg font-bold text-[#0f172a] dark:text-white leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-[13px] text-[#475569] dark:text-[#94a3b8]">{topic.audience}</p>
                  </div>
                  <a
                    {...makeNavProps(`/services/${topic.relatedServiceSlug}/`)}
                    className="text-[13px] font-semibold text-[#2563eb] dark:text-[#38bdf8] hover:underline"
                  >
                    Related Service Scope
                  </a>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // 6. REUSABLE GUIDE TEMPLATE (/guides/template/)
  if (route === '/guides/template/') {
    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <article className="max-w-[900px] mx-auto px-4 sm:px-6 space-y-10">
          <header className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[
                { label: 'Home', route: '/' },
                { label: 'Guides', route: '/guides/' },
                { label: 'Reusable Template' },
              ]}
            />
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight text-balance">
              {GUIDE_TEMPLATE_SPEC.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-mono text-[#64748b] dark:text-[#94a3b8]">
              <span>Author: {GUIDE_TEMPLATE_SPEC.authorName}</span>
              <span aria-hidden="true">·</span>
              <span>Published: <time dateTime={GUIDE_TEMPLATE_SPEC.publishedIso}>{GUIDE_TEMPLATE_SPEC.publishedLabel}</time></span>
              <span aria-hidden="true">·</span>
              <span>Last updated: <time dateTime={GUIDE_TEMPLATE_SPEC.updatedIso}>{GUIDE_TEMPLATE_SPEC.updatedLabel}</time></span>
            </div>
            <div className="p-5 rounded-xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e]">
              <h2 className="text-[14px] font-bold text-[#0f172a] dark:text-white mb-1.5">
                Direct Answer Summary
              </h2>
              <p className="text-[14.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                {GUIDE_TEMPLATE_SPEC.directAnswer}
              </p>
            </div>
          </header>

          <figure className="p-8 rounded-2xl border border-dashed border-[#94a3b8] dark:border-[#334155] bg-white dark:bg-[#0c121e] text-center space-y-2">
            <Globe className="w-8 h-8 mx-auto text-[#2563eb] dark:text-[#38bdf8]" aria-hidden="true" />
            <figcaption className="text-[13.5px] text-[#475569] dark:text-[#94a3b8]">
              {GUIDE_TEMPLATE_SPEC.photoPlaceholderNote}
            </figcaption>
          </figure>

          <section className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Step-by-Step Guide Sections
            </h2>
            {GUIDE_TEMPLATE_SPEC.steps.map((step) => (
              <section
                key={step.heading}
                className="p-6 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] space-y-3"
              >
                <h3 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">{step.heading}</h3>
                <p className="text-[14.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">{step.body}</p>
                {step.checklist && (
                  <ul className="space-y-1.5 pt-2">
                    {step.checklist.map((c) => (
                      <li key={c} className="flex items-start gap-2 text-[13.5px] text-[#1e293b] dark:text-[#cbd5e1]">
                        <Check className="w-4 h-4 text-[#2563eb] dark:text-[#38bdf8] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Comparison Table Template
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#dbe3ee] dark:border-[#1c273b] text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-3.5 px-4">Option</th>
                    <th className="py-3.5 px-4">Best For</th>
                    <th className="py-3.5 px-4">Verified Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dbe3ee] dark:divide-[#1c273b]">
                  {GUIDE_TEMPLATE_SPEC.comparisonRows.map((row) => (
                    <tr key={row.option}>
                      <td className="py-3.5 px-4 font-semibold text-[#0f172a] dark:text-white">{row.option}</td>
                      <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">{row.bestFor}</td>
                      <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8]">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="p-6 rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
              Author Notes
            </h2>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              {GUIDE_TEMPLATE_SPEC.firstHandPlaceholder}
            </p>
          </section>
        </article>
      </div>
    );
  }

  // 7. ABOUT PAGE (/about/)
  if (route === '/about/') {
    return (
      <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-4 pb-8 border-b border-[#dbe3ee] dark:border-[#1c273b]">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[{ label: 'Home', route: '/' }, { label: 'About M R S' }]}
            />
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={resolvePublicAsset('mrs_profile_avatar.webp', route)}
                alt={adminProfile.avatarAltText || 'M R S official profile portrait'}
                width={64}
                height={64}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#2563eb] dark:border-[#38bdf8]"
              />
              <div>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
                  About {adminProfile.siteName}
                </h1>
                <p className="text-[14px] font-mono text-[#2563eb] dark:text-[#38bdf8]">
                  {SITE_IDENTITY.location} · {SITE_IDENTITY.timezone} · Established {yearly.establishedYear}
                </p>
              </div>
            </div>
            <p className="text-[16px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {adminProfile.availabilityNote}
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Who Operates This Site &amp; Why It Exists
            </h2>
            <div className="space-y-3 text-[15px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
              {adminProfile.bioParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
              {adminProfile.whyWorkWithMe?.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </section>

          <section className="space-y-4 pt-6 border-t border-[#dbe3ee] dark:border-[#1c273b]">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Verified Training &amp; Background Highlights
            </h2>
            <ul className="space-y-2.5">
              {adminProfile.coursesCertifications.map((cert) => (
                <li key={cert} className="flex items-start gap-2.5 text-[14.5px] text-[#1e293b] dark:text-[#cbd5e1]">
                  <Check className="w-4 h-4 text-[#2563eb] dark:text-[#38bdf8] shrink-0 mt-1" aria-hidden="true" />
                  <span>{cert}</span>
                </li>
              ))}
            </ul>
            <p className="text-[14px] text-[#64748b] dark:text-[#94a3b8]">
              [ADD YOUR OWN EXPERIENCE HERE: share your favorite client outcomes, tools you rely on daily, or certification dates.]
            </p>
          </section>

          <section className="space-y-4 pt-6 border-t border-[#dbe3ee] dark:border-[#1c273b]">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
              Verified Public Profiles
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VERIFIED_SOCIAL_PROFILES.map((profile) => (
                <li key={profile.url}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] hover:border-[#2563eb] dark:hover:border-[#38bdf8]"
                  >
                    <div>
                      <div className="font-semibold text-[14px] text-[#0f172a] dark:text-white">{profile.label}</div>
                      <div className="text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">{profile.handle}</div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    );
  }

  // 8. CONTACT PAGE (/contact/)
  if (route === '/contact/') {
    return (
      <div>
        <div className="pt-10 pb-2 bg-white dark:bg-[#0a101b]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-3">
            <Breadcrumbs
              currentRoute={route}
              onNavigate={onNavigate}
              items={[{ label: 'Home', route: '/' }, { label: 'Contact M R S' }]}
            />
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
              Contact {adminProfile.siteName}
            </h1>
            <p className="text-[14.5px] text-[#475569] dark:text-[#94a3b8]">
              Public contact desk placeholder: <span className="font-mono">{SITE_IDENTITY.publicContactEmailPlaceholder}</span> — or message directly using the form, Calendly scheduling, or verified profiles below.
            </p>
          </div>
        </div>
        <ContactSection currentRoute={route} onNavigate={onNavigate} />
      </div>
    );
  }

  // 9. LEGAL & TRUST STATIC PAGES (/privacy/, /terms/, /disclosure/)
  const isPrivacy = route === '/privacy/';
  const isTerms = route === '/terms/';
  const isDisclosure = route === '/disclosure/';

  if (!isPrivacy && !isTerms && !isDisclosure) {
    return (
      <div className="py-16 sm:py-24 bg-[#f4f7fb] dark:bg-[#070b14]">
        <div className="max-w-[780px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-[12.5px] font-mono text-[#2563eb] dark:text-[#38bdf8] font-semibold">
            HTTP 404 · Not Found
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="text-[16px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
            No page exists at <code className="font-mono text-[14px]">{route}</code> inside the {SITE_IDENTITY.siteName} hub. Browse one of our verified sections below:
          </p>
          <nav aria-label="404 Recovery Navigation" className="flex flex-wrap gap-3 pt-2">
            <a
              {...makeNavProps('/')}
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[13.5px] font-bold"
            >
              Return Home
            </a>
            <a
              {...makeNavProps('/websites/')}
              className="px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-white text-[13.5px] font-semibold"
            >
              Websites Directory ({counts.websitesCount})
            </a>
            <a
              {...makeNavProps('/services/')}
              className="px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-white text-[13.5px] font-semibold"
            >
              All Services ({counts.totalServices})
            </a>
            <a
              {...makeNavProps('/guides/')}
              className="px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-white text-[13.5px] font-semibold"
            >
              Guides
            </a>
            <a
              {...makeNavProps('/contact/')}
              className="px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] text-[#0f172a] dark:text-white text-[13.5px] font-semibold"
            >
              Contact {SITE_IDENTITY.siteName}
            </a>
          </nav>
        </div>
      </div>
    );
  }

  const pageTitle = isPrivacy
    ? 'Privacy Policy'
    : isTerms
      ? 'Terms of Service'
      : 'Affiliate & Advertising Disclosure';

  return (
    <div className="py-12 sm:py-16 bg-[#f4f7fb] dark:bg-[#070b14]">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-3 pb-6 border-b border-[#dbe3ee] dark:border-[#1c273b]">
          <Breadcrumbs
            currentRoute={route}
            onNavigate={onNavigate}
            items={[{ label: 'Home', route: '/' }, { label: pageTitle }]}
          />
          <div className="inline-flex items-center gap-2 text-[12.5px] font-mono text-[#2563eb] dark:text-[#38bdf8]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{SITE_IDENTITY.siteName} Trust &amp; Compliance</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-[12.5px] font-mono text-[#64748b] dark:text-[#94a3b8]">
            Last updated: {DATA_LAST_UPDATED_LABEL} · Effective Year {yearly.currentYear}
          </p>
          <nav aria-label="Legal and Compliance Pages" className="flex flex-wrap gap-3 pt-1 text-[13px] font-semibold">
            <a {...makeNavProps('/privacy/')} className="text-[#2563eb] dark:text-[#38bdf8] hover:underline">
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a {...makeNavProps('/terms/')} className="text-[#2563eb] dark:text-[#38bdf8] hover:underline">
              Terms of Service
            </a>
            <span aria-hidden="true">·</span>
            <a {...makeNavProps('/disclosure/')} className="text-[#2563eb] dark:text-[#38bdf8] hover:underline">
              Affiliate Disclosure
            </a>
          </nav>
        </div>

        {isPrivacy && (
          <div className="space-y-6 text-[15px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                1. Information You Voluntarily Submit
              </h2>
              <p>
                When you submit the Contact Inquiry form, we record only your name, email address, selected service topic, and message so we can respond to your technical or administrative request.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                2. Browser Theme Preference
              </h2>
              <p>
                Switching between dark and light themes saves a single preference key (<code className="font-mono text-[13px]">mrs_tech_theme_mode</code>) in browser storage. No user passwords or payment card credentials are requested or stored on this website.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                3. Analytics &amp; Tag Management
              </h2>
              <p>
                This site uses Google Tag Manager (<code className="font-mono text-[13px]">GTM-W6J5933Z</code>) and Google Analytics 4 (<code className="font-mono text-[13px]">G-JEX3JZK5P5</code>) to measure aggregate page traffic and outbound partner engagement.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                4. External Websites &amp; Partner Links
              </h2>
              <p>
                Outbound links to affiliated M R S portals or sponsored partner offers (<code className="font-mono text-[13px]">rel=&quot;sponsored noopener&quot;</code>) lead to external domains governed by their own privacy notices.
              </p>
            </section>
          </div>
        )}

        {isTerms && (
          <div className="space-y-6 text-[15px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                1. Purpose of This Hub
              </h2>
              <p>
                This platform operates as the official digital services directory, websites showcase, and resource hub for {SITE_IDENTITY.siteName}. Formal project engagements are confirmed via written scope prior to commencement.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                2. Scope, Turnaround &amp; Revision Policy
              </h2>
              <p>
                Published USD and BDT rate ranges, turnaround estimates, and revision rounds on each service page apply once scope requirements and prerequisites are mutually confirmed.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                3. Acceptable Usage
              </h2>
              <p>
                Visitors agree not to automate spam submissions or overload public API routes. Server rate limiting and payload validation protect site availability for everyone.
              </p>
            </section>
          </div>
        )}

        {isDisclosure && (
          <div className="space-y-6 text-[15px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                1. Affiliate &amp; Partner Compensation
              </h2>
              <p>
                {AFFILIATE_DISCLOSURE_SHORT} Currently, the hub includes {DISPLAY_BANNER_ADS.length} verified commerce banner creatives (Alibaba WW and AliExpress WW) and {SPONSOR_ADS_LINKS.length} sponsored partner links.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                2. Sponsored Link Attributes
              </h2>
              <p>
                Every affiliate banner and sponsored partner link across our site uses <code className="font-mono text-[13px]">rel=&quot;sponsored noopener&quot;</code> and opens in a new tab so visitors and search crawlers can clearly distinguish commercial partner placements from editorial content.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#0f172a] dark:text-white">
                3. Editorial Independence
              </h2>
              <p>
                Service specifications, technical guides, and website dossiers published by {SITE_IDENTITY.siteName} remain independent of affiliate placements. No sponsored link influences service rates or factual specifications.
              </p>
              <a
                href={SITE_IDENTITY.servicesPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#2563eb] dark:text-[#38bdf8] hover:underline pt-2"
              >
                <span>Visit M R S Services Portal</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
