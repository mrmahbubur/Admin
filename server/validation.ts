import dns from 'dns/promises';
import net from 'net';
import { z } from 'zod';

export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please provide your name.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(3, 'Please provide a valid email address for follow-up.')
    .max(140, 'Email address must be 140 characters or fewer.')
    .email('Please provide a valid email address for follow-up.'),
  topic: z
    .string()
    .trim()
    .max(80, 'Topic must be 80 characters or fewer.')
    .optional()
    .default('General Inquiry'),
  message: z
    .string()
    .trim()
    .min(3, 'Please enter a brief message describing your request.')
    .max(2000, 'Message must be 2000 characters or fewer.'),
});

export const createWebsiteSchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, 'Valid website URL is required.')
    .max(240, 'Website URL is too long.'),
  name: z.string().trim().max(80, 'Name must be 80 characters or fewer.').optional(),
  category: z.string().trim().max(40, 'Category must be 40 characters or fewer.').optional(),
  description: z.string().trim().max(260, 'Description must be 260 characters or fewer.').optional(),
});

export const websiteIdParamSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid website identifier.');

export const servicesQuerySchema = z.object({
  category: z.string().trim().max(60, 'Category filter is too long.').optional().default(''),
  q: z.string().trim().max(100, 'Search query is too long.').optional().default(''),
});

function isDisallowedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // Link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
  if (a === 192 && b === 168) return true; // RFC1918
  if (a === 192 && b === 0 && parts[2] === 0) return true;
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isDisallowedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase().replace(/^\[|\]$/g, '');
  const version = net.isIP(cleaned);
  if (version === 4) {
    return isDisallowedIpv4(cleaned);
  }
  if (version === 6) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('::ffff:')) {
      return isDisallowedIpv4(cleaned.slice(7));
    }
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd')) return true; // Unique local
    if (/^fe[89ab]/.test(cleaned)) return true; // Link-local fe80::/10
    if (cleaned.startsWith('ff')) return true; // Multicast
    return false;
  }
  return true;
}

export async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  const normalized = /^https?:\/\//i.test(rawUrl.trim())
    ? rawUrl.trim()
    : `https://${rawUrl.trim()}`;

  const parsed = new URL(normalized);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http and https URLs are permitted.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Embedded credentials in URLs are not allowed.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('Internal or local hostnames are not permitted.');
  }

  if (net.isIP(host)) {
    if (isDisallowedIp(host)) {
      throw new Error('Private or reserved IP addresses are not permitted.');
    }
    return parsed;
  }

  let records: { address: string }[];
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error('Target hostname could not be resolved.');
  }

  if (!records.length || records.some((rec) => isDisallowedIp(rec.address))) {
    throw new Error('Target hostname resolves to a restricted network range.');
  }

  return parsed;
}
