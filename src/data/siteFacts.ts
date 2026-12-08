import { MRS_SERVICES_CATALOG, SERVICES_PORTAL_URL } from './servicesCatalog';
import { DISPLAY_BANNER_ADS } from './displayAdsData';
import { SPONSOR_ADS_LINKS } from './sponsorsData';
import { CURATED_SITE_DETAILS } from './siteDetailsData';

export const DATA_LAST_UPDATED_ISO = '2026-12-08';
export const DATA_LAST_UPDATED_LABEL = 'December 8, 2026';

export const AFFILIATE_DISCLOSURE_SHORT =
  'Disclosure: M R S displays sponsored partner placements and affiliate links (Alibaba WW, AliExpress WW, and listed partners). Clicking external partner offers may earn a commission at no extra cost to you.';

export const SITE_IDENTITY = {
  siteName: 'M R S',
  shortTagline: 'Remote IT Support, Virtual Assistance & Digital Operations',
  homepageTitle: 'M R S — Remote IT, Virtual Assistance, Services & Web Hub',
  homepageDescription:
    'Official M R S hub for remote IT support, virtual assistance, CMS web management, technical writing, helpful guides, and live websites.',
  location: 'Global / Remote',
  timezone: 'GMT+06:00',
  establishedYear: 2018,
  certification: '360-hour computer systems course',
  servicesPortalUrl: SERVICES_PORTAL_URL,
  calendlyUrl: 'https://calendly.com/mrxshahin',
  publicContactEmailPlaceholder: '[ADD PUBLIC BUSINESS CONTACT EMAIL OR KEEP INQUIRY FORM]',
} as const;

export const VERIFIED_SOCIAL_PROFILES = [
  { label: 'AI Portfolio', handle: 'mrxshahin.ai.studio', url: 'https://mrxshahin.ai.studio/' },
  { label: 'Services Portal', handle: 'mrs-services.ai.studio', url: 'https://mrs-services.ai.studio/' },
  { label: 'LinkedIn', handle: 'in/mrmahbubur', url: 'https://www.linkedin.com/in/mrmahbubur' },
  { label: 'GitHub', handle: 'github.com/mrmahbubur', url: 'https://github.com/mrmahbubur' },
  { label: 'X', handle: '@Mrshahinx', url: 'https://x.com/Mrshahinx' },
  { label: 'Bluesky', handle: 'mrxshahin.bsky.social', url: 'https://bsky.app/profile/mrxshahin.bsky.social' },
  { label: 'Goodreads', handle: 'goodreads.com/mrxshahin', url: 'https://www.goodreads.com/mrxshahin' },
] as const;

export const ORGANIZATION_SAME_AS = [
  'https://mrxshahin.ai.studio/',
  'https://mrs-services.ai.studio/',
  'https://www.linkedin.com/in/mrmahbubur',
  'https://x.com/Mrshahinx',
  'https://github.com/mrmahbubur',
  'https://bsky.app/profile/mrxshahin.bsky.social',
  'https://www.goodreads.com/mrxshahin',
] as const;

export const SERVICE_CATEGORY_ROUTES = [
  {
    slug: 'technical-admin',
    category: 'M R S Services' as const,
    name: 'Technical & Admin Services',
    summary:
      'Remote IT troubleshooting, CMS administration, AI automation, technical writing, web setup, ATS resumes, and virtual administrative operations backed by clear scope and revision rules.',
    howToChoose:
      'Pick Fixed packages for clearly scoped deliverables like ATS CVs or app store publishing, Hourly support for ongoing VA or data cleanup blocks, and Quote engagements for multi-step AI or IT workflows.',
  },
  {
    slug: 'iptv-plans',
    category: 'M R S IPTV' as const,
    name: 'IPTV Streaming Plans',
    summary:
      'Device setup guidance and multi-month live streaming VIP access compatible with Smart TV, Firestick, Android, iOS, and desktop media players.',
    howToChoose:
      'Confirm your primary player app (such as TiviMate, IPTV Smarters, or VLC) and device type before requesting 1, 2, 6, or 12-month activation credentials.',
  },
] as const;

export function getComputedSiteCounts() {
  const totalServices = MRS_SERVICES_CATALOG.length;
  const technicalServices = MRS_SERVICES_CATALOG.filter((s) => s.category === 'M R S Services').length;
  const iptvServices = MRS_SERVICES_CATALOG.filter((s) => s.category === 'M R S IPTV').length;
  const websitesCount = Object.keys(CURATED_SITE_DETAILS).length;
  const bannerAdsCount = DISPLAY_BANNER_ADS.length;
  const sponsorLinksCount = SPONSOR_ADS_LINKS.length;

  return {
    totalServices,
    technicalServices,
    iptvServices,
    websitesCount,
    bannerAdsCount,
    sponsorLinksCount,
    totalPartnerPlacements: bannerAdsCount + sponsorLinksCount,
  };
}
