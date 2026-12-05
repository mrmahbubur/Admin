import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from '../config';

function isPreviewOrLocalHost(hostnameRaw: string): boolean {
  const host = hostnameRaw.toLowerCase().split(':')[0];
  return (
    !host ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app') ||
    host.endsWith('.ai.studio')
  );
}

export function enforceHttpsInProduction(req: Request, res: Response, next: NextFunction) {
  if (!config.isProd) return next();
  if (req.path === '/health' || req.path === '/api/health') return next();

  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const hostOnly = hostHeader.split(',')[0].trim().split(':')[0].toLowerCase();
  if (hostOnly === 'localhost' || hostOnly === '127.0.0.1') {
    return next();
  }

  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (forwardedProto === 'http' && hostHeader) {
    return res.redirect(301, `https://${hostHeader.split(',')[0].trim()}${req.originalUrl}`);
  }
  return next();
}

export function createSecurityHeadersMiddleware() {
  const baseHelmet = helmet({
    contentSecurityPolicy: false,
    xFrameOptions: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: config.isProd
      ? { maxAge: 31536000, includeSubDomains: true }
      : false,
  });

  return (req: Request, res: Response, next: NextFunction) => {
    baseHelmet(req, res, () => {
      const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
      const allowPreviewFrame = !config.isProd || isPreviewOrLocalHost(host);

      const frameAncestors = allowPreviewFrame
        ? "'self' https://aistudio.google.com https://*.google.com"
        : "'none'";

      if (!allowPreviewFrame) {
        res.setHeader('X-Frame-Options', 'DENY');
      }

      const csp = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' https: data:",
        "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        `frame-ancestors ${frameAncestors}`,
      ].join('; ');

      res.setHeader('Content-Security-Policy', csp);
      next();
    });
  };
}

function isOriginAllowed(origin: string, req: Request): boolean {
  const cleanOrigin = origin.replace(/\/$/, '').toLowerCase();
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (hostHeader) {
    if (cleanOrigin === `https://${hostHeader}` || cleanOrigin === `http://${hostHeader}`) {
      return true;
    }
  }

  if (config.appUrl && cleanOrigin === config.appUrl.toLowerCase()) {
    return true;
  }

  if (config.allowedOrigins.some((allowed) => allowed.toLowerCase() === cleanOrigin)) {
    return true;
  }

  try {
    const parsed = new URL(cleanOrigin);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return true;
    }
    if (
      parsed.protocol === 'https:' &&
      (hostname.endsWith('.run.app') ||
        hostname.endsWith('.ai.studio') ||
        hostname.endsWith('.onrender.com') ||
        hostname === 'mrmahbubur.github.io')
    ) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

export function createCorsMiddleware() {
  return (req: Request, res: Response, next: NextFunction) => {
    const middleware = cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }
        if (isOriginAllowed(origin, req)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not permitted by CORS policy'));
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
      maxAge: 600,
    });

    middleware(req, res, (err) => {
      if (err) {
        return res.status(403).json({ success: false, error: 'Origin not allowed.' });
      }
      return next();
    });
  };
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 240,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: (req) => req.path === '/health' || req.path === '/api/health' || req.path === '/api/websites/stream',
  message: { success: false, error: 'Too many requests. Please try again shortly.' },
});

export const syncLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Sync rate limit reached. Please wait a moment before trying again.' },
});

export const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many inquiry submissions. Please wait before sending another.' },
});

export const adminMutationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Rate limit exceeded for management requests.' },
});

export function requireAdminToken(req: Request, res: Response, next: NextFunction) {
  const configuredToken = config.adminApiToken;
  if (!configuredToken) {
    return res.status(503).json({
      success: false,
      error: 'Administrative management token is not configured on this server.',
    });
  }

  const authHeader = String(req.headers.authorization || '');
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Authorization required.' });
  }

  const provided = authHeader.slice(7).trim();
  const expectedBuf = Buffer.from(configuredToken, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return res.status(401).json({ success: false, error: 'Invalid credentials.' });
  }

  return next();
}

export function safeErrorHandler(err: any, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    return next(err);
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Invalid JSON request payload.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, error: 'Request payload is too large.' });
  }
  console.error('[Server Request Error]', err);
  return res.status(500).json({ success: false, error: 'An unexpected error occurred.' });
}
