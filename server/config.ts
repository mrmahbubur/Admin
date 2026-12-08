import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function resolveGravatarIdentifier(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return 'mrxshahin';
  if (cleaned.includes('@')) {
    return crypto.createHash('sha256').update(cleaned.toLowerCase()).digest('hex');
  }
  return cleaned;
}

function parseCsvOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim().replace(/\/$/, ''))
    .filter((entry) => /^https?:\/\//i.test(entry));
}

const portRaw =
  (process.env.RENDER ? process.env.PORT : '') ||
  process.env.APP_PORT ||
  process.env.DEFAULT_APP_PORT ||
  '3000';

const parsedPort = parseInt(portRaw, 10);

const gravatarIdentifier = resolveGravatarIdentifier(
  process.env.GRAVATAR_USERNAME || process.env.GRAVATAR_EMAIL || 'mrxshahin'
);

const upstreamBase = (process.env.UPSTREAM_SOURCE_URL || 'https://mrxshahin.ai.studio').replace(
  /\/$/,
  ''
);

const rawAppUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/$/, '');
const appUrl = /^https?:\/\//i.test(rawAppUrl) ? rawAppUrl : '';

export const config = {
  rootDir: ROOT_DIR,
  port: Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3000,
  isProd: process.env.NODE_ENV === 'production',
  appUrl,
  allowedOrigins: parseCsvOrigins(process.env.ALLOWED_ORIGINS),
  adminApiToken: (process.env.ADMIN_API_TOKEN || '').trim(),
  gravatarIdentifier,
  gravatarApiKey: (
    process.env.GRAVATAR_API_KEY ||
    process.env.GRAVATAR_KEY ||
    process.env.GRAVATAR_TOKEN ||
    process.env.GRAVATAR ||
    process.env.GRAVATAR_SECRET ||
    ''
  ).trim(),
  gravatarV3ProfileUrl: `https://api.gravatar.com/v3/profiles/${encodeURIComponent(gravatarIdentifier)}`,
  gravatarPublicJsonUrl: `https://gravatar.com/${encodeURIComponent(gravatarIdentifier)}.json`,
  upstreamBase,
  upstreamRssUrl: `${upstreamBase}/rss.xml`,
  upstreamPoliciesUrl: `${upstreamBase}/api/policies/current`,
  dataDir: path.join(ROOT_DIR, 'data'),
  websitesCacheFile: path.join(ROOT_DIR, 'data', 'websites_cache.json'),
  inquiriesFile: path.join(ROOT_DIR, 'data', 'inquiries.json'),
  logoFile: path.join(ROOT_DIR, 'public', 'site_logo.svg'),
} as const;
