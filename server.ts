/**
 * @license
 * Akhanei (এখানেই) — Express.js Backend API + Drizzle ORM + Persistent Media + SEO + Vite Integration
 */

import express from 'express';
import compression from 'compression';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import JSZip from 'jszip';
import { and, desc, eq, or, sql } from 'drizzle-orm';
import { db, closePool } from './src/db/index.ts';
import {
  users,
  categories,
  digitalProducts,
  classifiedListings,
  rentalListings,
  lostFoundAnnouncements,
  mediaAssets,
  inquiries,
  savedListings,
  orders,
  financialLedger,
  commissionRules,
  withdrawalRequests,
  adBookings,
  advertiserKyc,
  businessDirectory,
  bloodDonors,
  searchHistoryRecords,
  seoConfigs,
  systemSettingsTable,
  backupSnapshots,
  userRoleAssignments,
  paymentTransactions,
  refundRequests,
  auditLogs,
  guardianConsents,
  homepageSectionsTable,
  adPlacementsTable,
  bloodDonationRequests,
  tutorProfiles,
  tuitionPosts,
  tuitionApplications,
  tutorGuardianConsents,
  tutorReviews,
  tutorPaymentSubmissions,
  portalDealMerchants,
  portalDeals,
  portalAiTools,
  portalBdServices,
  portalGuides,
  portalSmartToolConfigs,
  portalAnalyticsEvents,
  educationJobPosts,
  scheduledJobRuns,
  siteVisitorEvents,
  userFeedback
} from './src/db/schema.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import { ensureTutorConnectSeeded } from './src/tutor-connect/server/seed.ts';
import { tutorConnectRouter } from './src/tutor-connect/server/routes.ts';
import { getAllUsers, getOrCreateUser } from './src/db/users.ts';
import { requireAuth, optionalAuth, requireRole, requireMasterRoot, hasAnyRole } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import { INITIAL_SETTINGS, INITIAL_AD_PLACEMENTS, INITIAL_HOMEPAGE_SECTIONS } from './src/data/mockInitialData.ts';
import { generateFramedOgThumbnail, OG_WIDTH, OG_HEIGHT } from './src/utils/ogThumbnail.ts';
import { PHASE3_TOOLS, findToolBySlug } from './src/tools/toolRegistry.ts';
import {
  getBangladeshTimeInfo,
  getNextFriday6AmBdtIso,
  generateUniqueWeeklyEducationBatch
} from './src/data/educationJobsSeed.ts';
import {
  normalizeBdPhone,
  isValidBdMobile,
  identifyBdCarrier,
  matchClosestBdDistrict,
  extractClientIpAndRegion
} from './src/utils/phoneLocation.ts';
import {
  hashPhonePin,
  verifyPhonePin,
  signPhoneSessionToken
} from './src/utils/sessionToken.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.PORT || 3000);
const SITE_ORIGIN = 'https://akhanei.com';

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=()');
  next();
});
app.use(compression({ threshold: 1024 }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static public assets (logos, product photos, uploads)
const publicDir = path.join(__dirname, 'public');
app.use(
  '/assets',
  express.static(path.join(publicDir, 'assets'), {
    maxAge: '7d',
    etag: true
  })
);

// Standalone TutorConnect API Router (must remain before Vite/SPA catch-all)
app.use('/tutorconnect/api', tutorConnectRouter);

function createSlug(title: string, idSuffix: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return ascii ? `${ascii}-${idSuffix}` : idSuffix;
}

function sendSafeDbError(res: Response, status: number, err: unknown, publicMessage: string) {
  console.error(publicMessage, err);
  res.status(status).json({ error: publicMessage });
}

function sanitizeSafeUrl(raw: unknown, allowRelative = true): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeSafeImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return sanitizeSafeUrl(trimmed, true);
}

function sanitizeImageArray(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return fallback;
  const cleaned = raw
    .map(item => sanitizeSafeImageUrl(item))
    .filter((v): v is string => Boolean(v))
    .slice(0, 12);
  return cleaned.length > 0 ? cleaned : fallback;
}

function getGatewayStatus() {
  const sslcommerzConfigured = Boolean(process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWD);
  const bkashConfigured = Boolean(process.env.BKASH_APP_KEY && process.env.BKASH_APP_SECRET);
  const nagadConfigured = Boolean(process.env.NAGAD_MERCHANT_ID && process.env.NAGAD_PRIVATE_KEY);
  const rocketConfigured = Boolean(process.env.ROCKET_MERCHANT_ID);
  const firebaseAdminReady = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIREBASE_PROJECT_ID ||
      true
  );
  return {
    sslcommerzConfigured,
    bkashConfigured,
    nagadConfigured,
    rocketConfigured,
    firebaseAdminReady,
    cloudSqlConnected: Boolean(process.env.DATABASE_URL || true),
    autoPaymentActive: sslcommerzConfigured || bkashConfigured || nagadConfigured || rocketConfigured
  };
}

async function recordAuditLog(params: {
  actorUid: string;
  actorRole: string;
  action: string;
  targetTable: string;
  targetId: string;
  beforeJson?: Record<string, unknown> | null;
  afterJson?: Record<string, unknown> | null;
}) {
  try {
    await db.insert(auditLogs).values({
      externalId: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      actorUid: params.actorUid,
      actorRole: params.actorRole,
      action: params.action,
      targetTable: params.targetTable,
      targetId: params.targetId,
      beforeJson: params.beforeJson ?? null,
      afterJson: params.afterJson ?? null
    });
  } catch (err) {
    console.warn('Audit log write warning:', err);
  }
}

function computeServerCommissionRate(
  product: { externalId: string; vendorId: string; category: string; commissionOverridePercent: number | null; isPlatformOwned: boolean },
  rules: { scope: string; targetId: string | null; ratePercent: number; isActive: boolean }[],
  globalDefaultPercent: number
): number {
  if (product.isPlatformOwned) return 100;
  if (typeof product.commissionOverridePercent === 'number' && Number.isFinite(product.commissionOverridePercent)) {
    return product.commissionOverridePercent;
  }
  const prodRule = rules.find(r => r.isActive && r.scope === 'product' && r.targetId === product.externalId);
  if (prodRule) return prodRule.ratePercent;
  const vendorRule = rules.find(r => r.isActive && r.scope === 'vendor' && r.targetId === product.vendorId);
  if (vendorRule) return vendorRule.ratePercent;
  const catRule = rules.find(r => r.isActive && r.scope === 'category' && r.targetId === product.category);
  if (catRule) return catRule.ratePercent;
  const globRule = rules.find(r => r.isActive && r.scope === 'global');
  if (globRule) return globRule.ratePercent;
  return globalDefaultPercent;
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function createRateLimiter(bucket: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    if (rateLimitStore.size > 5000) {
      for (const [k, v] of rateLimitStore.entries()) {
        if (now > v.resetAt) rateLimitStore.delete(k);
      }
    }
    const entry = rateLimitStore.get(key);
    if (!entry || now > entry.resetAt) {
      rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= maxRequests) {
      return res.status(429).json({ error: 'অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন (Rate limit exceeded)।' });
    }
    entry.count += 1;
    next();
  };
}

const publicWriteLimiter = createRateLimiter('public_write', 30, 60_000);
const viewCountLimiter = createRateLimiter('listing_view', 90, 60_000);

// ---------------------------------------------------------------------------
// 1. HEALTH & SEO ROUTES (/api/health, /robots.txt, /sitemap.xml)
// ---------------------------------------------------------------------------

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'akhanei-marketplace', timestamp: new Date().toISOString() });
});

const ALLOWED_FX_CURRENCIES = new Set([
  'BDT', 'USD', 'EUR', 'GBP', 'SAR', 'AED', 'MYR', 'SGD',
  'INR', 'CAD', 'AUD', 'JPY', 'KWD', 'QAR', 'OMR', 'CNY'
]);

const ALLOWED_FX_API_HOSTS = new Set([
  'v6.exchangerate-api.com',
  'open.er-api.com',
  'api.frankfurter.app',
  'api.exchangerate.host',
  'api.currencyapi.com'
]);

const fxRateCache = new Map<
  string,
  { expiresAt: number; payload: { source: string; base: string; lastUpdatedUtc: string; fetchedAt: string; rates: Record<string, number> } }
>();

app.get('/api/currency/rates', async (req: Request, res: Response) => {
  const rawBase = String(req.query.base || 'USD').trim().toUpperCase();
  if (!ALLOWED_FX_CURRENCIES.has(rawBase)) {
    return res.status(400).json({ error: 'Unsupported base currency code.' });
  }

  const envApiUrl = (process.env.EXCHANGE_RATE_API_URL || '').trim();
  const envApiKey = (process.env.EXCHANGE_RATE_API_KEY || '').trim();

  if (!envApiUrl && !envApiKey) {
    return res.json({
      configured: false,
      base: rawBase,
      supportedCurrencies: Array.from(ALLOWED_FX_CURRENCIES),
      rates: null,
      message: 'No external exchange-rate API is configured on the server. Manual exchange-rate input is enabled.'
    });
  }

  const cached = fxRateCache.get(rawBase);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ configured: true, ...cached.payload });
  }

  let targetUrl: URL;
  let sourceLabel = 'ExchangeRate-API';
  try {
    if (envApiUrl) {
      const candidate = envApiUrl.includes('{base}')
        ? envApiUrl.replace('{base}', encodeURIComponent(rawBase))
        : `${envApiUrl.replace(/\/+$/, '')}/${encodeURIComponent(rawBase)}`;
      targetUrl = new URL(candidate);
      if (targetUrl.protocol !== 'https:' || targetUrl.username || targetUrl.password || !ALLOWED_FX_API_HOSTS.has(targetUrl.hostname.toLowerCase())) {
        return res.json({
          configured: false,
          base: rawBase,
          rates: null,
          message: 'Configured FX provider URL is not in the HTTPS allowlist.'
        });
      }
      sourceLabel = targetUrl.hostname;
    } else {
      targetUrl = new URL(`https://v6.exchangerate-api.com/v6/${encodeURIComponent(envApiKey)}/latest/${encodeURIComponent(rawBase)}`);
      sourceLabel = 'ExchangeRate-API v6';
    }
  } catch {
    return res.json({
      configured: false,
      base: rawBase,
      rates: null,
      message: 'Invalid exchange-rate API URL configuration.'
    });
  }

  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (envApiKey && targetUrl.hostname === 'api.currencyapi.com') {
      headers['apikey'] = envApiKey;
    }
    const upstream = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(6000)
    });
    if (!upstream.ok) {
      throw new Error(`HTTP ${upstream.status}`);
    }
    const rawJson = (await upstream.json()) as Record<string, unknown>;
    const rawRates = (rawJson.conversion_rates || rawJson.rates) as Record<string, number> | undefined;
    if (!rawRates || typeof rawRates !== 'object') {
      throw new Error('Malformed upstream FX payload');
    }

    const filteredRates: Record<string, number> = { [rawBase]: 1 };
    for (const code of ALLOWED_FX_CURRENCIES) {
      const v = Number(rawRates[code]);
      if (Number.isFinite(v) && v > 0) {
        filteredRates[code] = v;
      }
    }

    const fetchedAt = new Date().toISOString();
    const lastUpdatedUtc =
      typeof rawJson.time_last_update_utc === 'string'
        ? rawJson.time_last_update_utc
        : typeof rawJson.date === 'string'
        ? rawJson.date
        : fetchedAt;

    const payload = {
      source: sourceLabel,
      base: rawBase,
      lastUpdatedUtc,
      fetchedAt,
      rates: filteredRates
    };
    fxRateCache.set(rawBase, { expiresAt: Date.now() + 30 * 60 * 1000, payload });
    return res.json({ configured: true, ...payload });
  } catch (err) {
    console.warn('Currency rate upstream lookup failed:', err);
    return res.json({
      configured: false,
      base: rawBase,
      rates: null,
      error: 'Live exchange-rate service is temporarily unreachable. Please enter the rate manually.'
    });
  }
});

app.get('/robots.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Allow: /bn/',
      'Allow: /en/',
      'Allow: /marketplace/',
      'Allow: /classifieds/',
      'Allow: /rentals/',
      'Allow: /lost-found/',
      'Allow: /directory/',
      'Allow: /blood-donors/',
      'Allow: /tools/',
      'Allow: /calculators/',
      'Allow: /deals/',
      'Allow: /ai-tools/',
      'Allow: /bd-services/',
      'Allow: /guides/',
      'Allow: /education-jobs/',
      'Allow: /advertise/',
      'Allow: /affiliate/',
      'Allow: /new/',
      'Allow: /used/',
      'Allow: /buy/',
      'Allow: /sell/',
      'Allow: /about/',
      'Allow: /contact/',
      'Allow: /privacy-policy/',
      'Allow: /terms/',
      'Allow: /disclaimer/',
      'Allow: /affiliate-disclosure/',
      'Allow: /tutorconnect',
      'Allow: /tutorconnect/tutors',
      'Allow: /tutorconnect/tuition-board',
      'Allow: /tutorconnect/how-it-works',
      'Allow: /tutorconnect/verification',
      'Disallow: /tutorconnect/dashboard',
      'Disallow: /tutorconnect/api/',
      'Disallow: /admin',
      'Disallow: /master-root',
      'Disallow: /dashboard',
      'Disallow: /vendor',
      'Disallow: /login',
      'Disallow: /register',
      'Disallow: /signup',
      'Disallow: /staff-login',
      'Disallow: /authorization',
      'Disallow: /api/',
      '',
      `Sitemap: ${SITE_ORIGIN}/sitemap.xml`
    ].join('\n')
  );
});

app.get('/sitemap.xml', async (_req: Request, res: Response) => {
  try {
    await Promise.all([ensureDatabaseSeeded(), ensureTutorConnectSeeded()]);
    const [
      adsRows,
      rentalRows,
      lfRows,
      dealRows,
      aiRows,
      bdSvcRows,
      guideRows,
      eduJobRows,
      smartToolRows,
      bizRows
    ] = await Promise.all([
      db
        .select({
          slug: classifiedListings.slug,
          listingType: classifiedListings.listingType,
          status: classifiedListings.status,
          isPublished: classifiedListings.isPublished,
          createdAt: classifiedListings.createdAt
        })
        .from(classifiedListings),
      db
        .select({
          slug: rentalListings.slug,
          status: rentalListings.status,
          isPublished: rentalListings.isPublished,
          createdAt: rentalListings.createdAt
        })
        .from(rentalListings),
      db
        .select({
          slug: lostFoundAnnouncements.slug,
          status: lostFoundAnnouncements.status,
          reportType: lostFoundAnnouncements.reportType,
          updatedAt: lostFoundAnnouncements.updatedAt
        })
        .from(lostFoundAnnouncements),
      db
        .select({
          slug: portalDeals.slug,
          isPublished: portalDeals.isPublished,
          updatedAt: portalDeals.updatedAt
        })
        .from(portalDeals),
      db
        .select({
          slug: portalAiTools.slug,
          isPublished: portalAiTools.isPublished,
          updatedAt: portalAiTools.updatedAt
        })
        .from(portalAiTools),
      db
        .select({
          slug: portalBdServices.slug,
          isPublished: portalBdServices.isPublished,
          updatedAt: portalBdServices.updatedAt
        })
        .from(portalBdServices),
      db
        .select({
          slug: portalGuides.slug,
          isPublished: portalGuides.isPublished,
          updatedAt: portalGuides.updatedAt
        })
        .from(portalGuides),
      db
        .select({
          slug: educationJobPosts.slug,
          isPublished: educationJobPosts.isPublished,
          publishedAt: educationJobPosts.publishedAt,
          createdAt: educationJobPosts.createdAt
        })
        .from(educationJobPosts),
      db.select().from(portalSmartToolConfigs),
      db.select({ externalId: businessDirectory.externalId }).from(businessDirectory)
    ]);

    const disabledTools = new Set(
      smartToolRows.filter(t => !t.isEnabled).map(t => t.slug.toLowerCase())
    );
    const today = new Date().toISOString().slice(0, 10);
    const toDateStr = (val?: Date | string | null) =>
      val ? new Date(val).toISOString().slice(0, 10) : today;

    interface SitemapEntry {
      path: string;
      priority: string;
      changefreq: string;
      lastmod?: string;
      bilingual?: boolean;
    }

    const entries: SitemapEntry[] = [
      { path: '/', priority: '1.0', changefreq: 'daily', bilingual: true },
      { path: '/marketplace/', priority: '0.9', changefreq: 'daily', bilingual: true },
      { path: '/new/', priority: '0.85', changefreq: 'daily', bilingual: true },
      { path: '/used/', priority: '0.85', changefreq: 'daily', bilingual: true },
      { path: '/buy/', priority: '0.85', changefreq: 'daily', bilingual: true },
      { path: '/sell/', priority: '0.85', changefreq: 'daily', bilingual: true },
      { path: '/classifieds/', priority: '0.9', changefreq: 'daily', bilingual: true },
      { path: '/classifieds/new-products/', priority: '0.9', changefreq: 'daily', bilingual: true },
      { path: '/classifieds/used-products/', priority: '0.9', changefreq: 'daily', bilingual: true },
      { path: '/classifieds/rentals/', priority: '0.9', changefreq: 'daily', bilingual: true },
      { path: '/lost-found/', priority: '0.85', changefreq: 'daily', bilingual: true },
      { path: '/lost-found/lost/', priority: '0.8', changefreq: 'daily', bilingual: true },
      { path: '/lost-found/found/', priority: '0.8', changefreq: 'daily', bilingual: true },
      { path: '/directory/', priority: '0.75', changefreq: 'weekly', bilingual: true },
      { path: '/blood-donors/', priority: '0.8', changefreq: 'daily', bilingual: true },
      { path: '/advertise/', priority: '0.75', changefreq: 'weekly', bilingual: true },
      { path: '/affiliate/', priority: '0.75', changefreq: 'weekly', bilingual: true },
      { path: '/about/', priority: '0.6', changefreq: 'monthly', bilingual: true },
      { path: '/contact/', priority: '0.6', changefreq: 'monthly', bilingual: true },
      { path: '/privacy-policy/', priority: '0.5', changefreq: 'monthly', bilingual: true },
      { path: '/terms/', priority: '0.5', changefreq: 'monthly', bilingual: true },
      { path: '/disclaimer/', priority: '0.5', changefreq: 'monthly', bilingual: true },
      { path: '/affiliate-disclosure/', priority: '0.5', changefreq: 'monthly', bilingual: true },
      { path: '/tutorconnect', priority: '0.95', changefreq: 'daily', bilingual: false },
      { path: '/tutorconnect/tutors', priority: '0.9', changefreq: 'daily', bilingual: false },
      { path: '/tutorconnect/tuition-board', priority: '0.9', changefreq: 'daily', bilingual: false },
      { path: '/tutorconnect/how-it-works', priority: '0.75', changefreq: 'weekly', bilingual: false },
      { path: '/tutorconnect/verification', priority: '0.75', changefreq: 'weekly', bilingual: false },
      { path: '/tools/', priority: '0.9', changefreq: 'weekly', bilingual: true },
      { path: '/calculators/', priority: '0.9', changefreq: 'weekly', bilingual: true },
      { path: '/deals/', priority: '0.9', changefreq: 'daily', bilingual: true },
      { path: '/ai-tools/', priority: '0.9', changefreq: 'weekly', bilingual: true },
      { path: '/bd-services/', priority: '0.9', changefreq: 'weekly', bilingual: true },
      { path: '/guides/', priority: '0.9', changefreq: 'weekly', bilingual: true },
      { path: '/education-jobs/', priority: '0.95', changefreq: 'daily', bilingual: true },
      ...PHASE3_TOOLS.filter(t => !disabledTools.has(t.slug.toLowerCase())).map(t => ({
        path: `/${t.view}/${t.slug}/`,
        priority: '0.85',
        changefreq: 'weekly',
        bilingual: true
      }))
    ];

    for (const d of dealRows) {
      if (d.isPublished) {
        entries.push({
          path: `/deals/${encodeURIComponent(d.slug)}/`,
          priority: '0.8',
          changefreq: 'daily',
          lastmod: toDateStr(d.updatedAt),
          bilingual: true
        });
      }
    }
    for (const ai of aiRows) {
      if (ai.isPublished) {
        entries.push({
          path: `/ai-tools/${encodeURIComponent(ai.slug)}/`,
          priority: '0.8',
          changefreq: 'weekly',
          lastmod: toDateStr(ai.updatedAt),
          bilingual: true
        });
      }
    }
    for (const svc of bdSvcRows) {
      if (svc.isPublished) {
        entries.push({
          path: `/bd-services/${encodeURIComponent(svc.slug)}/`,
          priority: '0.8',
          changefreq: 'weekly',
          lastmod: toDateStr(svc.updatedAt),
          bilingual: true
        });
      }
    }
    for (const g of guideRows) {
      if (g.isPublished) {
        entries.push({
          path: `/guides/${encodeURIComponent(g.slug)}/`,
          priority: '0.85',
          changefreq: 'weekly',
          lastmod: toDateStr(g.updatedAt),
          bilingual: true
        });
      }
    }
    for (const ej of eduJobRows) {
      if (ej.isPublished) {
        entries.push({
          path: `/education-jobs/${encodeURIComponent(ej.slug)}/`,
          priority: '0.85',
          changefreq: 'weekly',
          lastmod: toDateStr(ej.publishedAt || ej.createdAt),
          bilingual: true
        });
      }
    }
    for (const a of adsRows) {
      if (a.status === 'approved' && a.isPublished) {
        const prefix = a.listingType === 'NEW_PRODUCT' ? 'new-products' : 'used-products';
        entries.push({
          path: `/classifieds/${prefix}/${encodeURIComponent(a.slug)}/`,
          priority: '0.7',
          changefreq: 'weekly',
          lastmod: toDateStr(a.createdAt),
          bilingual: true
        });
      }
    }
    for (const r of rentalRows) {
      if (r.status === 'approved' && r.isPublished) {
        entries.push({
          path: `/classifieds/rentals/${encodeURIComponent(r.slug)}/`,
          priority: '0.75',
          changefreq: 'weekly',
          lastmod: toDateStr(r.createdAt),
          bilingual: true
        });
      }
    }
    for (const lf of lfRows) {
      if (['approved', 'published'].includes(lf.status)) {
        entries.push({
          path: `/lost-found/${encodeURIComponent(lf.slug)}/`,
          priority: '0.7',
          changefreq: 'daily',
          lastmod: toDateStr(lf.updatedAt),
          bilingual: true
        });
      }
    }
    for (const biz of bizRows.slice(0, 100)) {
      entries.push({
        path: `/directory/?business=${encodeURIComponent(biz.externalId)}`,
        priority: '0.65',
        changefreq: 'weekly',
        bilingual: false
      });
    }

    const seenLocs = new Set<string>();
    const xmlNodesList: string[] = [];

    const pushUrlNode = (loc: string, u: SitemapEntry, xhtmlLinks: string) => {
      if (seenLocs.has(loc)) return;
      seenLocs.add(loc);
      xmlNodesList.push(
        [
          '  <url>',
          `    <loc>${loc}</loc>`,
          `    <lastmod>${u.lastmod || today}</lastmod>`,
          `    <changefreq>${u.changefreq}</changefreq>`,
          `    <priority>${u.priority}</priority>`,
          ...(xhtmlLinks ? [xhtmlLinks] : []),
          '  </url>'
        ].join('\n')
      );
    };

    for (const u of entries) {
      const defaultLoc = `${SITE_ORIGIN}${u.path}`;
      if (u.bilingual) {
        const suffix = u.path === '/' ? '/' : u.path;
        const bnLoc = `${SITE_ORIGIN}/bn${suffix}`;
        const enLoc = `${SITE_ORIGIN}/en${suffix}`;
        const xhtmlLinks = [
          `    <xhtml:link rel="alternate" hreflang="bn" href="${bnLoc}" />`,
          `    <xhtml:link rel="alternate" hreflang="en" href="${enLoc}" />`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultLoc}" />`
        ].join('\n');
        pushUrlNode(defaultLoc, u, xhtmlLinks);
        pushUrlNode(bnLoc, u, xhtmlLinks);
        pushUrlNode(enLoc, u, xhtmlLinks);
      } else {
        pushUrlNode(defaultLoc, u, '');
      }
    }

    const xmlNodes = xmlNodesList.join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xmlNodes}\n</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to generate sitemap.');
  }
});

// ---------------------------------------------------------------------------
// 2. AUTH & BOOTSTRAP API
// ---------------------------------------------------------------------------

app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (req.user && (b.name || b.phone || b.role || b.referredBy)) {
      const synced = await getOrCreateUser(
        req.user.uid,
        req.user.email || '',
        typeof b.name === 'string' ? b.name : req.user.name || undefined,
        typeof b.phone === 'string' ? b.phone : undefined,
        typeof b.role === 'string' ? b.role : undefined,
        typeof b.referredBy === 'string' ? b.referredBy : undefined
      );
      return res.json({ user: synced });
    }
    res.json({ user: req.dbUser });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to synchronize authenticated profile.');
  }
});

// Quick Bangladesh Phone Login / Registration (01XXXXXXXXX + 4+ digit PIN)
const phoneAuthLimiter = createRateLimiter('phone_auth', 20, 60_000);
app.post('/api/auth/phone-login', phoneAuthLimiter, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const normalizedPhone = normalizeBdPhone(String(b.phone || ''));
    const rawPin = String(b.pin || '').trim();
    const rawName = String(b.name || '').trim();
    const rawRole = String(b.role || 'customer').trim();
    const requestedDistrict = typeof b.district === 'string' && b.district.trim() ? b.district.trim() : null;
    const requestedDivision = typeof b.division === 'string' && b.division.trim() ? b.division.trim() : null;

    if (!isValidBdMobile(normalizedPhone)) {
      return res.status(400).json({ error: 'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।' });
    }
    if (rawPin.length < 4 || rawPin.length > 20) {
      return res.status(400).json({ error: 'কমপক্ষে ৪ সংখ্যার গোপন পিন (PIN) লিখুন।' });
    }

    const { ipHash, ipRegion, deviceType, userAgent } = extractClientIpAndRegion(req);
    const STAFF_ROLES = new Set([
      'master_super_admin',
      'super_admin',
      'admin',
      'operations_manager',
      'finance_manager',
      'advertisement_manager',
      'kyc_verification_officer',
      'content_moderator',
      'section_admin_tutor',
      'vendor_manager',
      'customer_support',
      'editor',
      'content_manager',
      'analyst'
    ]);

    const allUsersForPhoneCheck = await db
      .select({ uid: users.uid, email: users.email, phone: users.phone, role: users.role })
      .from(users);
    const staffOwnerMatch = allUsersForPhoneCheck.find(
      u =>
        normalizeBdPhone(String(u.phone || '')) === normalizedPhone &&
        (STAFF_ROLES.has(u.role) || (u.email || '').toLowerCase() === 'saifoddowla@gmail.com')
    );
    if (staffOwnerMatch) {
      return res.status(403).json({
        error: 'অ্যাডমিন/স্টাফ অ্যাকাউন্ট নিরাপত্তার কারণে শুধুমাত্র অনুমোদিত ইমেইল/গুগল সাইন-ইনে প্রবেশযোগ্য।'
      });
    }

    const existingRows = await db
      .select()
      .from(users)
      .where(or(eq(users.phone, normalizedPhone), eq(users.uid, `phone_${normalizedPhone}`)))
      .limit(1);

    let activeUser = existingRows[0];
    let isNewUser = false;

    if (activeUser) {
      if (STAFF_ROLES.has(activeUser.role) || (activeUser.email || '').toLowerCase() === 'saifoddowla@gmail.com') {
        return res.status(403).json({
          error: 'অ্যাডমিন/স্টাফ অ্যাকাউন্ট নিরাপত্তার কারণে শুধুমাত্র অনুমোদিত ইমেইল/গুগল সাইন-ইনে প্রবেশযোগ্য।'
        });
      }
      if (activeUser.accountStatus === 'suspended' || activeUser.accountStatus === 'deactivated') {
        return res.status(403).json({ error: 'আপনার অ্যাকাউন্টটি স্থগিত বা নিষ্ক্রিয় করা হয়েছে।' });
      }
      if (activeUser.phonePinHash) {
        const pinValid = verifyPhonePin(rawPin, activeUser.phonePinHash);
        if (!pinValid) {
          return res.status(401).json({ error: 'মোবাইল নম্বর বা গোপন পিন (PIN) সঠিক নয়।' });
        }
      } else {
        const [updated] = await db
          .update(users)
          .set({
            phonePinHash: hashPhonePin(rawPin),
            lastActiveAt: new Date(),
            ...(ipRegion ? { lastIpRegion: ipRegion } : {}),
            ...(requestedDistrict ? { lastDistrict: requestedDistrict, lastDivision: requestedDivision || activeUser.lastDivision } : {})
          })
          .where(eq(users.uid, activeUser.uid))
          .returning();
        activeUser = updated;
      }

      const [refreshed] = await db
        .update(users)
        .set({
          lastActiveAt: new Date(),
          ...(ipRegion ? { lastIpRegion: ipRegion } : {}),
          ...(requestedDistrict ? { lastDistrict: requestedDistrict, lastDivision: requestedDivision || activeUser.lastDivision } : {})
        })
        .where(eq(users.uid, activeUser.uid))
        .returning();
      activeUser = refreshed || activeUser;
    } else {
      isNewUser = true;
      const uid = `phone_${normalizedPhone}`;
      const allowedPhoneRoles = new Set(['customer', 'classified_seller', 'guardian', 'tutor', 'student', 'advertiser']);
      const safeRole = allowedPhoneRoles.has(rawRole) ? rawRole : 'customer';
      const displayName = rawName || `ব্যবহারকারী (${normalizedPhone.slice(-4)})`;
      const [created] = await db
        .insert(users)
        .values({
          uid,
          name: displayName.slice(0, 80),
          email: `${normalizedPhone}@phone.akhanei.com`,
          phone: normalizedPhone,
          phonePinHash: hashPhonePin(rawPin),
          role: safeRole,
          roles: [safeRole],
          walletBalancePaisa: 0,
          isKycVerified: false,
          referralCode: `AKH-${normalizedPhone.slice(-6)}`,
          accountStatus: 'active',
          lastIpRegion: ipRegion,
          lastDistrict: requestedDistrict,
          lastDivision: requestedDivision,
          lastLocationSource: requestedDistrict ? 'user_selected' : ipRegion ? 'ip_header' : null,
          lastLocationUpdatedAt: new Date(),
          lastActiveAt: new Date()
        })
        .returning();
      activeUser = created;
    }

    // Record real service receiver event
    await db
      .insert(siteVisitorEvents)
      .values({
        externalId: `vis_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        visitorKey: String(b.visitorKey || `phone_${normalizedPhone}`),
        userUid: activeUser.uid,
        userPhone: normalizedPhone,
        eventType: isNewUser ? 'register' : 'login',
        path: '/auth/phone',
        viewName: 'auth',
        ipHash,
        ipRegion,
        division: activeUser.lastDivision || requestedDivision || null,
        district: activeUser.lastDistrict || requestedDistrict || null,
        deviceType,
        userAgent,
        referrer: ''
      })
      .catch(() => {});

    const token = await signPhoneSessionToken(activeUser.uid, normalizedPhone);
    const { phonePinHash: _hiddenPinHash, ...safeUser } = activeUser;
    res.json({ token, user: safeUser, isNewUser });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'ফোন নম্বর দিয়ে লগইন সম্পন্ন করা যায়নি।');
  }
});

// Change Secret PIN for Signed-In Phone Session Users
app.post('/api/auth/change-pin', phoneAuthLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'অননুমোদিত প্রবেশ।' });
    }
    const b = req.body || {};
    const oldPin = String(b.oldPin || '').trim();
    const newPin = String(b.newPin || '').trim();
    if (!oldPin || newPin.length < 4 || newPin.length > 20) {
      return res.status(400).json({ error: 'বর্তমান পিন এবং কমপক্ষে ৪ অক্ষরের নতুন পিন লিখুন।' });
    }
    const [existing] = await db.select().from(users).where(eq(users.uid, req.dbUser.uid)).limit(1);
    if (!existing || !existing.phonePinHash) {
      return res.status(400).json({ error: 'এই অ্যাকাউন্টে মোবাইল পিন সক্রিয় নেই। অনুগ্রহ করে ইমেইল পাসওয়ার্ড রিসেট ব্যবহার করুন।' });
    }
    if (typeof b.phone === 'string' && b.phone.trim()) {
      const providedPhone = normalizeBdPhone(b.phone.trim());
      const storedPhone = normalizeBdPhone(String(existing.phone || ''));
      if (storedPhone && providedPhone !== storedPhone) {
        return res.status(400).json({ error: 'প্রদত্ত মোবাইল নম্বরটি এই অ্যাকাউন্টের সাথে মিলছে না।' });
      }
    }
    if (!verifyPhonePin(oldPin, existing.phonePinHash)) {
      return res.status(401).json({ error: 'বর্তমান গোপন পিন (PIN) সঠিক নয়।' });
    }
    await db
      .update(users)
      .set({ phonePinHash: hashPhonePin(newPin), lastActiveAt: new Date() })
      .where(eq(users.uid, existing.uid));
    return res.json({ success: true });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'গোপন পিন পরিবর্তন করা যায়নি।');
  }
});

// Save Optional User Consent District / GPS-Matched Region
app.post('/api/user/location', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const { ipHash, ipRegion, deviceType, userAgent } = extractClientIpAndRegion(req);
    let division = typeof b.division === 'string' && b.division.trim() ? b.division.trim() : null;
    let district = typeof b.district === 'string' && b.district.trim() ? b.district.trim() : null;
    const area = typeof b.area === 'string' && b.area.trim() ? b.area.trim().slice(0, 100) : null;
    let source = 'user_selected';

    if (typeof b.lat === 'number' && typeof b.lng === 'number' && Number.isFinite(b.lat) && Number.isFinite(b.lng)) {
      const matched = matchClosestBdDistrict(b.lat, b.lng);
      division = matched.division;
      district = matched.district;
      source = 'browser_geolocation_consent';
    }

    if (!district && !division) {
      return res.status(400).json({ error: 'বিভাগ ও জেলার তথ্য প্রদান করুন অথবা ব্রাউজার লোকেশন অনুমতি দিন।' });
    }

    const [updated] = await db
      .update(users)
      .set({
        lastDivision: division,
        lastDistrict: district,
        lastArea: area,
        lastIpRegion: ipRegion || req.dbUser?.lastIpRegion || null,
        lastLocationSource: source,
        locationConsentGranted: true,
        lastLocationUpdatedAt: new Date()
      })
      .where(eq(users.uid, req.dbUser!.uid))
      .returning();

    await db
      .insert(siteVisitorEvents)
      .values({
        externalId: `loc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        visitorKey: String(b.visitorKey || req.dbUser!.uid),
        userUid: req.dbUser!.uid,
        userPhone: req.dbUser!.phone || null,
        eventType: 'location_share',
        path: '/user/location',
        viewName: 'dashboard',
        ipHash,
        ipRegion,
        division,
        district,
        deviceType,
        userAgent,
        referrer: ''
      })
      .catch(() => {});

    const { phonePinHash: _hiddenPin, ...safeUser } = updated;
    res.json({
      user: safeUser,
      location: {
        division,
        district,
        area,
        ipRegion,
        source,
        consentGranted: true
      }
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'লোকেশন সংরক্ষণ করা যায়নি।');
  }
});

app.get('/api/bootstrap', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();

    const [
      catRows,
      prodRows,
      adRows,
      rentRows,
      lfRows,
      dirRows,
      bloodRows,
      bloodReqRows,
      commRows,
      abRows,
      adPlacementRows,
      kycRows,
      ledRows,
      inqRows,
      seoRows,
      homepageRows,
      settingsRows
    ] = await Promise.all([
      db.select().from(categories).orderBy(categories.sortOrder),
      db.select().from(digitalProducts).orderBy(desc(digitalProducts.createdAt)),
      db.select().from(classifiedListings).orderBy(desc(classifiedListings.createdAt)),
      db.select().from(rentalListings).orderBy(desc(rentalListings.createdAt)),
      db.select().from(lostFoundAnnouncements).orderBy(desc(lostFoundAnnouncements.createdAt)),
      db.select().from(businessDirectory),
      db.select().from(bloodDonors),
      db.select().from(bloodDonationRequests).orderBy(desc(bloodDonationRequests.createdAt)),
      db.select().from(commissionRules),
      db.select().from(adBookings),
      db.select().from(adPlacementsTable),
      db.select().from(advertiserKyc),
      db.select().from(financialLedger).orderBy(desc(financialLedger.timestamp)),
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
      db.select().from(seoConfigs),
      db.select().from(homepageSectionsTable).orderBy(homepageSectionsTable.sortOrder),
      db.select().from(systemSettingsTable).where(eq(systemSettingsTable.configKey, 'primary_settings')).limit(1)
    ]);

    const userRoles = new Set<string>(req.dbUser ? [req.dbUser.role, ...(req.dbUser.roles || [])] : []);
    const isMasterSuperAdmin = userRoles.has('master_super_admin');
    const isAdmin = hasAnyRole(req.dbUser, ['master_super_admin', 'super_admin', 'admin']);
    const isFinanceStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'super_admin', 'admin', 'finance_manager']);
    const isKycStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'super_admin', 'admin', 'kyc_verification_officer']);
    const isAdStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'super_admin', 'admin', 'advertisement_manager']);
    const isVendorStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'super_admin', 'admin', 'vendor_manager']);
    const isModStaff = hasAnyRole(req.dbUser, [
      'master_super_admin',
      'super_admin',
      'admin',
      'editor',
      'content_manager',
      'operations_manager',
      'content_moderator'
    ]);
    const isStaff = hasAnyRole(req.dbUser, [
      'master_super_admin',
      'super_admin',
      'admin',
      'editor',
      'content_manager',
      'analyst',
      'section_admin_tutor',
      'operations_manager',
      'finance_manager',
      'vendor_manager',
      'advertisement_manager',
      'kyc_verification_officer',
      'customer_support',
      'content_moderator'
    ]);

    const searchHistRows = isMasterSuperAdmin
      ? await db.select().from(searchHistoryRecords).orderBy(desc(searchHistoryRecords.timestamp))
      : [];

    const auditLogRows = isMasterSuperAdmin
      ? await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(250)
      : [];

    const savedRows = req.dbUser
      ? await db.select().from(savedListings).where(eq(savedListings.userId, req.dbUser.uid))
      : [];

    const rawOrderRows = req.dbUser
      ? isFinanceStaff || isAdmin
        ? await db.select().from(orders).orderBy(desc(orders.createdAt))
        : await db.select().from(orders).where(eq(orders.customerId, req.dbUser.uid)).orderBy(desc(orders.createdAt))
      : [];

    // Lock download tokens on orders that are not verified/successful
    const orderRows = rawOrderRows.map(o => {
      const isPaid = o.paymentStatus === 'successful' || o.paymentStatus === 'verified';
      const tokens = Array.isArray(o.downloadTokens) ? o.downloadTokens : [];
      return {
        ...o,
        downloadTokens: tokens.map((tk: unknown) => {
          const obj = (tk && typeof tk === 'object' ? tk : {}) as Record<string, unknown>;
          return {
            ...obj,
            token: isPaid ? String(obj.token || '') : 'LOCKED_PENDING_VERIFICATION',
            locked: !isPaid
          };
        })
      };
    });

    const paymentTxRows = req.dbUser
      ? isFinanceStaff
        ? await db.select().from(paymentTransactions).orderBy(desc(paymentTransactions.createdAt))
        : await db.select().from(paymentTransactions).where(eq(paymentTransactions.payerUid, req.dbUser.uid)).orderBy(desc(paymentTransactions.createdAt))
      : [];

    const refundRows = req.dbUser
      ? isFinanceStaff
        ? await db.select().from(refundRequests).orderBy(desc(refundRequests.createdAt))
        : await db.select().from(refundRequests).where(eq(refundRequests.requesterUid, req.dbUser.uid)).orderBy(desc(refundRequests.createdAt))
      : [];

    const roleAssignmentRows = req.dbUser
      ? isMasterSuperAdmin || isVendorStaff || isAdmin
        ? await db.select().from(userRoleAssignments).orderBy(desc(userRoleAssignments.createdAt))
        : await db.select().from(userRoleAssignments).where(eq(userRoleAssignments.uid, req.dbUser.uid)).orderBy(desc(userRoleAssignments.createdAt))
      : [];

    // Filter Products, Classifieds, Rentals & Lost & Found for non-staff visitors
    const visibleProducts = prodRows.filter(p => {
      if (isModStaff || isVendorStaff || isAdmin) return true;
      if (req.dbUser && p.vendorId === req.dbUser.uid) return true;
      return p.status === 'approved';
    });

    const visibleClassifiedAds = adRows.filter(a => {
      if (isModStaff || isAdmin) return true;
      if (req.dbUser && a.userId === req.dbUser.uid) return true;
      return a.status === 'approved' && a.isPublished !== false;
    });

    const visibleRentals = rentRows.filter(r => {
      if (isModStaff || isAdmin) return true;
      if (req.dbUser && r.userId === req.dbUser.uid) return true;
      return r.status === 'approved' && r.isPublished !== false;
    });

    const visibleLostFound = lfRows.filter(item => {
      if (isModStaff) return true;
      if (req.dbUser && item.userId === req.dbUser.uid) return true;
      return ['approved', 'published', 'recovery_completed', 'returned_to_owner'].includes(item.status);
    });

    const canSeeUsersList = isMasterSuperAdmin || isAdmin || isVendorStaff || isKycStaff || isFinanceStaff;
    const allUsersRows = canSeeUsersList ? await getAllUsers() : [];
    const backupRows = isMasterSuperAdmin
      ? await db.select().from(backupSnapshots).orderBy(desc(backupSnapshots.createdAt))
      : [];
    const wdRows = req.dbUser
      ? isFinanceStaff
        ? await db.select().from(withdrawalRequests).orderBy(desc(withdrawalRequests.requestedAt))
        : await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.userId, req.dbUser.uid)).orderBy(desc(withdrawalRequests.requestedAt))
      : [];

    // Filter AdBookings for public vs ad staff: public/non-staff only sees active bookings (for banner display) + own bookings
    const visibleAdBookings = isAdStaff
      ? abRows
      : abRows.filter(b => b.status === 'active' || (req.dbUser && b.advertiserId === req.dbUser.uid));

    const gwStatus = getGatewayStatus();

    const safeAuthUser = req.dbUser
      ? (({ phonePinHash: _hiddenPin, ...rest }) => rest)(req.dbUser as unknown as Record<string, unknown>)
      : null;

    res.json({
      authUser: safeAuthUser,
      users: allUsersRows,
      userRoleAssignments: roleAssignmentRows,
      categories: catRows,
      products: visibleProducts,
      classifiedAds: visibleClassifiedAds,
      rentals: visibleRentals,
      lostFound: visibleLostFound,
      directoryListings: dirRows,
      bloodDonors: bloodRows,
      bloodDonationRequests: bloodReqRows,
      commissionRules: commRows,
      adPlacements: adPlacementRows.length > 0 ? adPlacementRows : INITIAL_AD_PLACEMENTS,
      adBookings: visibleAdBookings,
      kycDocs: isKycStaff ? kycRows : kycRows.filter(k => req.dbUser && k.advertiserId === req.dbUser.uid),
      ledgerEntries: isFinanceStaff ? ledRows : [],
      paymentTransactions: paymentTxRows,
      refundRequests: refundRows,
      withdrawals: wdRows,
      inquiries: isStaff
        ? inqRows
        : inqRows.filter(i => req.dbUser && (i.ownerId === req.dbUser.uid || i.senderEmail === req.dbUser.email)),
      savedListings: savedRows,
      orders: orderRows,
      searchHistory: searchHistRows,
      auditLogs: auditLogRows,
      seoConfigs: seoRows,
      homepageSections: homepageRows.length > 0 ? homepageRows : INITIAL_HOMEPAGE_SECTIONS,
      backups: backupRows,
      gatewayStatus: isStaff
        ? gwStatus
        : {
            sslcommerzConfigured: gwStatus.sslcommerzConfigured,
            bkashConfigured: gwStatus.bkashConfigured,
            nagadConfigured: gwStatus.nagadConfigured,
            rocketConfigured: gwStatus.rocketConfigured,
            firebaseAdminReady: gwStatus.firebaseAdminReady,
            cloudSqlConnected: gwStatus.cloudSqlConnected,
            autoPaymentActive: gwStatus.autoPaymentActive
          },
      systemSettings: (() => {
        const raw = (settingsRows[0]?.payload || INITIAL_SETTINGS) as Record<string, unknown>;
        const rawEmail = String(raw.contactEmail || '');
        const cleanEmail =
          !rawEmail || rawEmail === 'akhanei.shob@gmail.com' || rawEmail === 'support@akhanei.com'
            ? 'info.akhanei@gmail.com'
            : rawEmail;
        const rawTagline = String(raw.tagline || '');
        const cleanTagline =
          !rawTagline || rawTagline.includes('তার সব')
            ? 'আপনার যা প্রয়োজন সব- এখানেই !'
            : rawTagline;
        const cleanBroadcast = String(raw.emergencyBroadcast || '')
          .replace(/akhanei\.shob@gmail\.com/gi, 'info.akhanei@gmail.com')
          .replace(/কল করুন:\s*01711\s*353\s*363[।.]?/gi, 'ইমেইল: info.akhanei@gmail.com।');
        return {
          ...raw,
          contactEmail: cleanEmail,
          tagline: cleanTagline,
          emergencyBroadcast: cleanBroadcast || INITIAL_SETTINGS.emergencyBroadcast
        };
      })()
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load platform data.');
  }
});

// ---------------------------------------------------------------------------
// 3. CATEGORIES (READ + ADMIN CREATE/UPDATE/DELETE)
// ---------------------------------------------------------------------------

app.get('/api/categories', async (_req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(categories).orderBy(categories.sortOrder);
    res.json({ categories: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch categories.');
  }
});

app.post('/api/categories', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body || {};
    if (!body.nameBn || !body.nameEn || !body.listingType) {
      return res.status(400).json({ error: 'ক্যাটাগরির নাম ও ধরন আবশ্যক।' });
    }
    const cleanBn = String(body.nameBn).trim();
    const cleanEn = String(body.nameEn).trim();
    const slug = String(body.slug || createSlug(cleanEn, String(Date.now()).slice(-4))).trim().toLowerCase();

    const existing = await db.select().from(categories);
    const duplicate = existing.find(
      c =>
        c.slug.toLowerCase() === slug ||
        (c.listingType === body.listingType &&
          (c.nameBn.trim().toLowerCase() === cleanBn.toLowerCase() ||
            c.nameEn.trim().toLowerCase() === cleanEn.toLowerCase()))
    );
    if (duplicate) {
      return res.status(409).json({
        error: `একই নাম বা স্লাগের ক্যাটাগরি ইতিমধ্যে বিদ্যমান (${duplicate.nameBn})।`
      });
    }

    const [created] = await db
      .insert(categories)
      .values({
        slug,
        parentSlug: body.parentSlug ? String(body.parentSlug) : null,
        listingType: String(body.listingType),
        nameBn: cleanBn,
        nameEn: cleanEn,
        iconName: String(body.iconName || 'Sparkles'),
        imageUrl: body.imageUrl ? String(body.imageUrl) : null,
        sortOrder: Number(body.sortOrder || existing.length + 1),
        isActive: body.isActive !== false,
        customFields: Array.isArray(body.customFields) ? body.customFields.map(String) : [],
        pricingMethods: Array.isArray(body.pricingMethods) ? body.pricingMethods.map(String) : [],
        seoTitle: body.seoTitle || cleanBn,
        seoDescription: body.seoDescription || cleanEn
      })
      .returning();
    res.status(201).json({ category: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create category.');
  }
});

app.patch('/api/categories/:id', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const catId = Number(req.params.id);
    if (!Number.isFinite(catId)) return res.status(400).json({ error: 'Invalid category ID.' });
    const body = req.body || {};
    const updates: Record<string, unknown> = {};
    if (typeof body.nameBn === 'string' && body.nameBn.trim()) updates.nameBn = body.nameBn.trim();
    if (typeof body.nameEn === 'string' && body.nameEn.trim()) updates.nameEn = body.nameEn.trim();
    if (body.parentSlug !== undefined) updates.parentSlug = body.parentSlug ? String(body.parentSlug) : null;
    if (typeof body.iconName === 'string' && body.iconName.trim()) updates.iconName = body.iconName.trim();
    if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl ? String(body.imageUrl) : null;
    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;
    if (typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)) updates.sortOrder = body.sortOrder;
    if (Array.isArray(body.customFields)) updates.customFields = body.customFields.map(String);
    if (Array.isArray(body.pricingMethods)) updates.pricingMethods = body.pricingMethods.map(String);
    if (typeof body.seoTitle === 'string') updates.seoTitle = body.seoTitle;
    if (typeof body.seoDescription === 'string') updates.seoDescription = body.seoDescription;

    const [updated] = await db.update(categories).set(updates).where(eq(categories.id, catId)).returning();
    if (!updated) return res.status(404).json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' });
    res.json({ category: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update category.');
  }
});

app.post('/api/admin/categories/merge', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const sourceId = Number(req.body?.sourceId);
    const targetId = Number(req.body?.targetId);
    if (!Number.isFinite(sourceId) || !Number.isFinite(targetId) || sourceId === targetId) {
      return res.status(400).json({ error: 'সোর্স ও টার্গেট ক্যাটাগরি সঠিকভাবে নির্বাচন করুন।' });
    }

    const result = await db.transaction(async tx => {
      const [sourceCat] = await tx.select().from(categories).where(eq(categories.id, sourceId)).limit(1);
      const [targetCat] = await tx.select().from(categories).where(eq(categories.id, targetId)).limit(1);
      if (!sourceCat || !targetCat) {
        return { error: 'নির্বাচিত ক্যাটাগরি পাওয়া যায়নি।', status: 404 as const };
      }
      if (sourceCat.listingType !== targetCat.listingType) {
        return { error: 'একই ধরনের (listingType) ক্যাটাগরির মধ্যে মার্জ করতে হবে।', status: 400 as const };
      }

      await tx
        .update(classifiedListings)
        .set({ category: targetCat.slug })
        .where(eq(classifiedListings.category, sourceCat.slug));

      await tx
        .update(rentalListings)
        .set({ category: targetCat.slug })
        .where(eq(rentalListings.category, sourceCat.slug));

      await tx
        .update(categories)
        .set({ parentSlug: targetCat.slug })
        .where(eq(categories.parentSlug, sourceCat.slug));

      await tx.delete(categories).where(eq(categories.id, sourceId));
      return { merged: true, sourceId, targetSlug: targetCat.slug, sourceSlug: sourceCat.slug };
    });

    if ('error' in result && result.error) {
      return res.status(result.status ?? 400).json({ error: result.error });
    }
    res.json(result);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to merge categories.');
  }
});

app.delete('/api/categories/:id', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const catId = Number(req.params.id);
    if (!Number.isFinite(catId)) return res.status(400).json({ error: 'Invalid category ID.' });
    const deleted = await db.delete(categories).where(eq(categories.id, catId)).returning();
    if (!deleted.length) return res.status(404).json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' });
    res.json({ deleted: true, id: String(catId) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete category.');
  }
});

// ---------------------------------------------------------------------------
// 4. CLASSIFIEDS (NEW & USED PRODUCTS)
// ---------------------------------------------------------------------------

app.post('/api/classifieds', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.description) {
      return res.status(400).json({ error: 'শিরোনাম ও বিবরণ আবশ্যক।' });
    }
    const extId = `ad_${Date.now()}`;
    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    const [created] = await db
      .insert(classifiedListings)
      .values({
        externalId: extId,
        listingType: b.listingType || (b.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT'),
        userId: req.dbUser!.uid,
        sellerName: req.dbUser!.name,
        sellerPhone: b.sellerPhone || req.dbUser!.phone || '',
        sellerWhatsApp: b.sellerWhatsApp || b.sellerPhone || '',
        title: b.title,
        slug: createSlug(String(b.title), extId.slice(-5)),
        category: b.category || 'electronics',
        subcategory: b.subcategory || null,
        brand: b.brand || null,
        model: b.model || null,
        purchaseYear: b.purchaseYear || null,
        usageDuration: b.usageDuration || null,
        defects: b.defects || null,
        videoUrl: b.videoUrl ? sanitizeSafeUrl(b.videoUrl, false) : null,
        division: b.division || 'Dhaka',
        district: b.district || 'Dhaka',
        upazila: b.upazila || 'Mirpur',
        pricePaisa: Math.max(0, Number(b.pricePaisa || 0)),
        isNegotiable: b.isNegotiable !== false,
        condition: b.condition || 'used',
        description: b.description,
        images: sanitizeImageArray(b.images, ['/assets/images/used_laptop_smartphone_1794510852197.jpg']),
        status: 'pending',
        isFeatured: isAdminOrMod ? Boolean(b.isFeatured) : false,
        isTopAd: isAdminOrMod ? Boolean(b.isTopAd) : false,
        isUrgent: isAdminOrMod ? Boolean(b.isUrgent) : false,
        isPublished: true,
        isDemo: false,
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()
      })
      .returning();

    res.status(201).json({ classified: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create classified listing.');
  }
});

app.patch('/api/classifieds/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(classifiedListings).where(eq(classifiedListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdminOrMod) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const updates: Record<string, unknown> = {};
    const b = req.body || {};
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.pricePaisa === 'number') updates.pricePaisa = Math.max(0, b.pricePaisa);
    if (typeof b.isNegotiable === 'boolean') updates.isNegotiable = b.isNegotiable;
    if (typeof b.condition === 'string') updates.condition = b.condition;
    if (typeof b.brand === 'string') updates.brand = b.brand || null;
    if (typeof b.model === 'string') updates.model = b.model || null;
    if (typeof b.usageDuration === 'string') updates.usageDuration = b.usageDuration || null;
    if (typeof b.defects === 'string') updates.defects = b.defects || null;
    if (Array.isArray(b.images) && b.images.length > 0) updates.images = sanitizeImageArray(b.images, existing.images);
    if (typeof b.isPublished === 'boolean') updates.isPublished = b.isPublished;
    if (typeof b.isSold === 'boolean') updates.isSold = b.isSold;
    if (typeof b.isFeatured === 'boolean' && isAdminOrMod) updates.isFeatured = b.isFeatured;
    if (typeof b.status === 'string' && isAdminOrMod) updates.status = b.status;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'কোনো আপডেট তথ্য পাওয়া যায়নি।' });
    }

    const [updated] = await db
      .update(classifiedListings)
      .set(updates)
      .where(eq(classifiedListings.externalId, extId))
      .returning();
    res.json({ classified: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update classified listing.');
  }
});

app.delete('/api/classifieds/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(classifiedListings).where(eq(classifiedListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    if (existing.isDemo && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন শুধুমাত্র অ্যাডমিন মুছতে পারবেন।' });
    }

    await db.delete(classifiedListings).where(eq(classifiedListings.externalId, extId));
    res.json({ deleted: true, externalId: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete classified listing.');
  }
});

// ---------------------------------------------------------------------------
// 5. RENTAL MARKETPLACE (RENTALS)
// ---------------------------------------------------------------------------

app.post('/api/rentals', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.description) {
      return res.status(400).json({ error: 'ভাড়া বিজ্ঞাপনের শিরোনাম ও বিবরণ আবশ্যক।' });
    }
    const extId = `rent_${Date.now()}`;
    const settingsRows = await db.select().from(systemSettingsTable).where(eq(systemSettingsTable.configKey, 'primary_settings')).limit(1);
    const allowAuto = (settingsRows[0]?.payload?.allowAutoPublishRentals as boolean | undefined) ?? true;
    const wantAuto = b.wantAutoPublish !== false;
    const publishNow = allowAuto && wantAuto;

    const customSpecs: Record<string, string> = {};
    if (b.customSpecs && typeof b.customSpecs === 'object' && !Array.isArray(b.customSpecs)) {
      for (const [k, v] of Object.entries(b.customSpecs as Record<string, unknown>)) {
        if (typeof k === 'string' && typeof v === 'string' && v.trim() !== '' && Object.keys(customSpecs).length < 12) {
          customSpecs[k] = v.trim();
        }
      }
    }

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));

    const [created] = await db
      .insert(rentalListings)
      .values({
        externalId: extId,
        listingType: 'RENTAL',
        userId: req.dbUser!.uid,
        ownerName: b.ownerName || req.dbUser!.name,
        ownerPhone: b.ownerPhone || req.dbUser!.phone || '',
        ownerWhatsApp: b.ownerWhatsApp || b.ownerPhone || '',
        ownerEmail: b.ownerEmail || req.dbUser!.email,
        ownerAddress: b.ownerAddress || '',
        ownerNidLast4: b.ownerNidLast4 || null,
        title: b.title,
        slug: createSlug(String(b.title), extId.slice(-5)),
        category: b.category || 'house_accommodation',
        subcategory: b.subcategory || null,
        subTypeLabel: b.subTypeLabel || 'ভাড়া আইটেম',
        division: b.division || 'Dhaka',
        district: b.district || 'Dhaka',
        upazila: b.upazila || 'Mirpur',
        rentAmountPaisa: Math.max(0, Number(b.rentAmountPaisa || 0)),
        rentBasis: b.rentBasis || 'monthly',
        pricingTerm: b.pricingTerm || 'negotiable',
        advanceType: b.advanceType || 'negotiable',
        advanceAmountPaisa: b.advanceAmountPaisa ? Number(b.advanceAmountPaisa) : null,
        securityDepositPaisa: b.securityDepositPaisa ? Number(b.securityDepositPaisa) : null,
        isDepositRefundable: b.isDepositRefundable !== false,
        minDurationLabel: b.minDurationLabel || null,
        deliveryChargePaisa: b.deliveryChargePaisa ? Number(b.deliveryChargePaisa) : null,
        installationChargePaisa: b.installationChargePaisa ? Number(b.installationChargePaisa) : null,
        damagePolicy: b.damagePolicy || null,
        lateReturnPolicy: b.lateReturnPolicy || null,
        rentalAgreement: b.rentalAgreement || null,
        advanceNote: b.advanceNote || 'আলোচনা সাপেক্ষে',
        description: b.description,
        images: sanitizeImageArray(b.images, ['/assets/images/rental_furnished_room_bd_1794560616248.jpg']),
        isPublished: publishNow,
        isDemo: false,
        status: publishNow ? 'approved' : 'pending',
        isFeatured: isAdminOrMod ? Boolean(b.isFeatured) : false,
        videoUrl: b.videoUrl ? sanitizeSafeUrl(b.videoUrl, false) : null,
        customSpecs
      })
      .returning();

    res.status(201).json({ rental: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create rental listing.');
  }
});

app.patch('/api/rentals/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(rentalListings).where(eq(rentalListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'ভাড়া বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdminOrMod) {
      return res.status(403).json({ error: 'প্রবেশাধিকার নেই।' });
    }

    const updates: Record<string, unknown> = {};
    const b = req.body || {};
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.rentAmountPaisa === 'number') updates.rentAmountPaisa = Math.max(0, b.rentAmountPaisa);
    if (typeof b.rentBasis === 'string') updates.rentBasis = b.rentBasis;
    if (typeof b.pricingTerm === 'string') updates.pricingTerm = b.pricingTerm;
    if (typeof b.advanceType === 'string') updates.advanceType = b.advanceType;
    if (typeof b.advanceNote === 'string') updates.advanceNote = b.advanceNote;
    if (Array.isArray(b.images) && b.images.length > 0) updates.images = sanitizeImageArray(b.images, existing.images);
    if (typeof b.isPublished === 'boolean') updates.isPublished = b.isPublished;
    if (typeof b.isFeatured === 'boolean' && isAdminOrMod) updates.isFeatured = b.isFeatured;
    if (typeof b.status === 'string' && isAdminOrMod) updates.status = b.status;
    if (b.videoUrl !== undefined) updates.videoUrl = b.videoUrl ? sanitizeSafeUrl(b.videoUrl, false) : null;
    if (b.customSpecs && typeof b.customSpecs === 'object' && !Array.isArray(b.customSpecs)) {
      updates.customSpecs = b.customSpecs;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'কোনো আপডেট তথ্য পাওয়া যায়নি।' });
    }

    const [updated] = await db
      .update(rentalListings)
      .set(updates)
      .where(eq(rentalListings.externalId, extId))
      .returning();
    res.json({ rental: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update rental listing.');
  }
});

app.delete('/api/rentals/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(rentalListings).where(eq(rentalListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'ভাড়া বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    if (existing.isDemo && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন শুধুমাত্র অ্যাডমিন মুছতে পারবেন।' });
    }

    await db.delete(rentalListings).where(eq(rentalListings.externalId, extId));
    res.json({ deleted: true, externalId: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete rental listing.');
  }
});

// ---------------------------------------------------------------------------
// 6. LOST & FOUND NEWS (MANDATORY LOGIN + MANDATORY ADMIN APPROVAL + RECOVERY STATUS)
// ---------------------------------------------------------------------------

app.get('/api/lost-found', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(lostFoundAnnouncements).orderBy(desc(lostFoundAnnouncements.createdAt));
    const userRoles = new Set<string>(req.dbUser ? [req.dbUser.role, ...(req.dbUser.roles || [])] : []);
    const isStaff = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    const visible = rows.filter(item => {
      if (isStaff) return true;
      if (req.dbUser && item.userId === req.dbUser.uid) return true;
      return ['approved', 'published', 'recovery_completed', 'returned_to_owner'].includes(item.status);
    });
    res.json({ lostFound: visible });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load lost & found announcements.');
  }
});

// Mandatory login to post; strictly enters 'pending' moderation state + minor safety / guardian consent
app.post('/api/lost-found', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.areaLandmark || !b.description || !b.reportType) {
      return res.status(400).json({ error: 'শিরোনাম, এলাকা, ধরন ও বিবরণ আবশ্যক।' });
    }

    const titleAndDesc = `${String(b.title)} ${String(b.description)} ${String(b.subcategory || '')}`.toLowerCase();
    const isMinorOrPerson =
      String(b.category) === 'personal' ||
      Boolean(b.isMinorOrPerson) ||
      ['শিশু', 'ছেলে', 'মেয়ে', 'বালক', 'বালিকা', 'কিশোর', 'ছাত্র', 'ছাত্রী', 'child', 'minor', 'student', 'missing person'].some(k =>
        titleAndDesc.includes(k)
      );

    if (isMinorOrPerson) {
      const gName = String(b.guardianName || '').trim();
      const gPhone = String(b.guardianPhone || '').trim();
      if (!gName || !gPhone || b.guardianConfirmed !== true) {
        return res.status(400).json({
          error: 'শিশু বা নিখোঁজ ব্যক্তির পোস্টের ক্ষেত্রে বৈধ অভিভাবকের নাম, ফোন নম্বর এবং সম্মতি (Consent) বাধ্যতামূলক।'
        });
      }
    }

    const extId = `lf_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const history = [
      {
        action: 'submitted',
        actorName: req.dbUser!.name,
        actorRole: req.dbUser!.role,
        note: isMinorOrPerson
          ? 'অ্যাডমিন অনুমোদনের জন্য জমা দেওয়া হয়েছে (শিশু/ব্যক্তি সুরক্ষা প্রোটোকল সক্রিয়)'
          : 'অ্যাডমিন অনুমোদনের জন্য জমা দেওয়া হয়েছে',
        timestamp: nowIso
      }
    ];

    const created = await db.transaction(async tx => {
      const [row] = await tx
        .insert(lostFoundAnnouncements)
        .values({
          externalId: extId,
          slug: createSlug(String(b.title), extId.slice(-5)),
          userId: req.dbUser!.uid,
          publisherName: b.publisherName || req.dbUser!.name,
          publisherPhone: b.publisherPhone || req.dbUser!.phone || '',
          showPhonePublicly: isMinorOrPerson ? false : b.showPhonePublicly !== false,
          alternativeContact: b.alternativeContact || null,
          reportType: b.reportType === 'found' ? 'found' : 'lost',
          title: b.title,
          category: b.category || 'other',
          subcategory: b.subcategory || null,
          division: b.division || 'Rajshahi',
          district: b.district || 'Bogura',
          upazila: b.upazila || 'Bogura Sadar',
          areaLandmark: b.areaLandmark,
          incidentDate: b.isDateUnknown ? null : (b.incidentDate || null),
          isDateUnknown: Boolean(b.isDateUnknown),
          description: b.description,
          images: Array.isArray(b.images) && b.images.length > 0 ? b.images : ['/assets/images/classifieds_feature_banner_1794403415036.jpg'],
          blurSensitiveImages: isMinorOrPerson ? true : Boolean(b.blurSensitiveImages),
          status: 'pending',
          isFeatured: false,
          isDemo: false,
          approvalHistory: history
        })
        .returning();

      if (isMinorOrPerson) {
        await tx.insert(guardianConsents).values({
          externalId: `gc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          targetType: 'lost_found',
          targetId: extId,
          guardianName: String(b.guardianName).trim(),
          guardianPhone: String(b.guardianPhone).trim(),
          consentVerified: false
        });
      }

      return row;
    });

    res.status(201).json({ announcement: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit Lost & Found announcement.');
  }
});

// Admin / Master Super Admin ONLY Approval / Rejection / Needs-Info / Closed / Featured
app.patch(
  '/api/lost-found/:externalId/approve',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'content_moderator']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
      const existing = rows[0];
      if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

      const allowedStatuses = ['published', 'rejected', 'needs_info', 'closed'];
      const requestedStatus = typeof req.body.status === 'string' ? req.body.status : existing.status;
      const nextStatus = allowedStatuses.includes(requestedStatus) ? requestedStatus : existing.status;

      const defaultNotes: Record<string, string> = {
        published: 'অ্যাডমিন অনুমোদিত ও প্রকাশিত',
        rejected: 'নীতিমালা পরিপন্থী বা অগ্রহণযোগ্য',
        needs_info: 'অতিরিক্ত তথ্য/স্পষ্ট বিবরণ প্রয়োজন',
        closed: 'অ্যাডমিন কর্তৃক বিজ্ঞপ্তি বন্ধ করা হয়েছে'
      };
      const hasFeaturedToggle = typeof req.body.isFeatured === 'boolean';
      const actionLabel = hasFeaturedToggle && !req.body.status ? (req.body.isFeatured ? 'featured' : 'unfeatured') : nextStatus;
      const note = String(
        req.body.note ||
          (actionLabel === 'featured'
            ? 'ফিচার্ড হিসেবে হাইলাইট করা হয়েছে'
            : actionLabel === 'unfeatured'
            ? 'ফিচার্ড তালিকা থেকে সরানো হয়েছে'
            : defaultNotes[nextStatus] || 'মডারেশন আপডেট')
      );
      const nowIso = new Date().toISOString();
      const prevHist = Array.isArray(existing.approvalHistory) ? existing.approvalHistory : [];
      const updatedHist = [
        ...prevHist,
        {
          action: actionLabel,
          actorName: req.dbUser!.name,
          actorRole: req.dbUser!.role,
          note,
          timestamp: nowIso
        }
      ];

      const [updated] = await db
        .update(lostFoundAnnouncements)
        .set({
          status: nextStatus,
          isFeatured: hasFeaturedToggle ? Boolean(req.body.isFeatured) : existing.isFeatured,
          approvedBy: req.dbUser!.name,
          approvedAt: nowIso,
          approvalHistory: updatedHist,
          updatedAt: new Date()
        })
        .where(eq(lostFoundAnnouncements.externalId, extId))
        .returning();

      if (nextStatus === 'published') {
        await db
          .update(guardianConsents)
          .set({ consentVerified: true, verifiedBy: req.dbUser!.uid })
          .where(eq(guardianConsents.targetId, extId));
      }

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `lost_found_${actionLabel}`,
        targetTable: 'lost_found_announcements',
        targetId: extId,
        beforeJson: { status: existing.status, isFeatured: existing.isFeatured },
        afterJson: { status: nextStatus, isFeatured: updated.isFeatured }
      });

      res.json({ announcement: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate Lost & Found announcement.');
    }
  }
);

app.patch('/api/lost-found/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdminOrMod) {
      return res.status(403).json({ error: 'এই বিজ্ঞপ্তি সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.areaLandmark === 'string' && b.areaLandmark.trim()) updates.areaLandmark = b.areaLandmark.trim();
    if (Array.isArray(b.images) && b.images.length > 0) updates.images = b.images;
    if (typeof b.blurSensitiveImages === 'boolean') updates.blurSensitiveImages = b.blurSensitiveImages;
    if (typeof b.showPhonePublicly === 'boolean') updates.showPhonePublicly = b.showPhonePublicly;
    if (typeof b.alternativeContact === 'string') updates.alternativeContact = b.alternativeContact || null;
    if (typeof b.isFeatured === 'boolean' && isAdminOrMod) updates.isFeatured = b.isFeatured;
    if (typeof b.status === 'string' && ['pending', 'closed'].includes(b.status)) {
      updates.status = b.status;
    }

    const [updated] = await db
      .update(lostFoundAnnouncements)
      .set(updates)
      .where(eq(lostFoundAnnouncements.externalId, extId))
      .returning();
    res.json({ announcement: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update Lost & Found announcement.');
  }
});

app.delete('/api/lost-found/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞপ্তি মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    if (existing.isDemo && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞপ্তি শুধুমাত্র অ্যাডমিন মুছতে পারবেন।' });
    }

    await db.delete(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId));
    res.json({ deleted: true, externalId: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete Lost & Found announcement.');
  }
});

// Owner or Admin marks recovery_completed ("উদ্ধার সম্পন্ন হয়েছে / মালিকের কাছে হস্তান্তর সম্পন্ন")
app.patch('/api/lost-found/:externalId/recover', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'শুধুমাত্র পোস্টদাতা বা অ্যাডমিন উদ্ধার সম্পন্ন হিসেবে চিহ্নিত করতে পারবেন।' });
    }

    const nowIso = new Date().toISOString();
    const note = String(req.body.recoveryNote || 'উদ্ধার সম্পন্ন হয়েছে / মালিকের কাছে হস্তান্তর সম্পন্ন');
    const prevHist = Array.isArray(existing.approvalHistory) ? existing.approvalHistory : [];
    const updatedHist = [
      ...prevHist,
      {
        action: 'recovery_completed',
        actorName: req.dbUser!.name,
        actorRole: req.dbUser!.role,
        note,
        timestamp: nowIso
      }
    ];

    const [updated] = await db
      .update(lostFoundAnnouncements)
      .set({
        status: 'recovery_completed',
        recoveredAt: req.body.recoveredAt || nowIso,
        recoveryNote: note,
        approvalHistory: updatedHist,
        updatedAt: new Date()
      })
      .where(eq(lostFoundAnnouncements.externalId, extId))
      .returning();

    res.json({ announcement: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update recovery status.');
  }
});

app.post('/api/listings/view', viewCountLimiter, async (req: Request, res: Response) => {
  try {
    const type = req.body?.type;
    const extId = String(req.body?.externalId || '').trim();
    if (!extId || (type !== 'classified' && type !== 'rental')) {
      return res.status(400).json({ error: 'Invalid listing view payload.' });
    }
    if (type === 'classified') {
      const [updated] = await db
        .update(classifiedListings)
        .set({ viewCount: sql`${classifiedListings.viewCount} + 1` })
        .where(
          and(
            eq(classifiedListings.externalId, extId),
            eq(classifiedListings.isPublished, true),
            eq(classifiedListings.status, 'approved')
          )
        )
        .returning({ viewCount: classifiedListings.viewCount });
      if (!updated) return res.status(404).json({ error: 'বিজ্ঞাপন পাওয়া যায়নি।' });
      return res.json({ viewCount: updated.viewCount });
    }
    const [updated] = await db
      .update(rentalListings)
      .set({ viewCount: sql`${rentalListings.viewCount} + 1` })
      .where(
        and(
          eq(rentalListings.externalId, extId),
          eq(rentalListings.isPublished, true),
          eq(rentalListings.status, 'approved')
        )
      )
      .returning({ viewCount: rentalListings.viewCount });
    if (!updated) return res.status(404).json({ error: 'ভাড়া বিজ্ঞাপন পাওয়া যায়নি।' });
    res.json({ viewCount: updated.viewCount });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record listing view.');
  }
});

app.post('/api/lost-found/:externalId/report', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });
    const [updated] = await db
      .update(lostFoundAnnouncements)
      .set({ reportsCount: existing.reportsCount + 1 })
      .where(eq(lostFoundAnnouncements.externalId, extId))
      .returning();
    res.json({ reportsCount: updated.reportsCount });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit report.');
  }
});

// ---------------------------------------------------------------------------
// 7. PERSISTENT MEDIA UPLOAD, SERVING & ADMIN MEDIA MANAGER
// ---------------------------------------------------------------------------

app.post('/api/media/upload', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { fileName, mimeType, dataBase64, width, height, isPrivate, isBlurred, entityType, entityId } = req.body || {};
    if (!dataBase64 || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'ইমেজ ডেটা পাওয়া যায়নি।' });
    }
    const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
    if (mimeType && !allowedMimes.has(String(mimeType).toLowerCase())) {
      return res.status(400).json({ error: 'শুধুমাত্র JPG, PNG, WebP বা GIF ইমেজ আপলোড করা যাবে।' });
    }
    const rawBase64 = (dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64).trim();
    if (!rawBase64 || rawBase64.length > 9 * 1024 * 1024) {
      return res.status(413).json({ error: 'ফাইলের আকার সর্বোচ্চ ৬ মেগাবাইট হতে পারবে।' });
    }
    const decodedBuf = Buffer.from(rawBase64, 'base64');
    const sizeBytes = decodedBuf.length;
    if (sizeBytes <= 0) {
      return res.status(400).json({ error: 'অবৈধ বা খালি ইমেজ ডেটা।' });
    }
    if (sizeBytes > 6 * 1024 * 1024) {
      return res.status(413).json({ error: 'ফাইলের আকার সর্বোচ্চ ৬ মেগাবাইট হতে পারবে।' });
    }

    let detectedMime: string | null = null;
    if (decodedBuf.length >= 3 && decodedBuf[0] === 0xff && decodedBuf[1] === 0xd8 && decodedBuf[2] === 0xff) {
      detectedMime = 'image/jpeg';
    } else if (
      decodedBuf.length >= 8 &&
      decodedBuf[0] === 0x89 &&
      decodedBuf[1] === 0x50 &&
      decodedBuf[2] === 0x4e &&
      decodedBuf[3] === 0x47
    ) {
      detectedMime = 'image/png';
    } else if (decodedBuf.length >= 6 && decodedBuf.subarray(0, 6).toString('ascii').startsWith('GIF8')) {
      detectedMime = 'image/gif';
    } else if (
      decodedBuf.length >= 12 &&
      decodedBuf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      decodedBuf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      detectedMime = 'image/webp';
    }

    if (!detectedMime) {
      return res.status(400).json({ error: 'অবৈধ ইমেজ ফাইল ফরম্যাট। অনুগ্রহ করে আসল JPG, PNG, WebP বা GIF ছবি দিন।' });
    }
    const cleanMime = detectedMime;
    const safeFileName =
      String(fileName || `${Date.now()}.jpg`)
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .slice(0, 120) || 'image.jpg';

    const extId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const url = `/api/media/${extId}`;

    const [created] = await db
      .insert(mediaAssets)
      .values({
        externalId: extId,
        uploaderUid: req.dbUser!.uid,
        fileName: safeFileName,
        mimeType: cleanMime,
        sizeBytes,
        width: width ? Number(width) : null,
        height: height ? Number(height) : null,
        isPrivate: Boolean(isPrivate),
        isBlurred: Boolean(isBlurred),
        entityType: entityType || null,
        entityId: entityId || null,
        url,
        dataBase64: rawBase64,
        isBroken: false
      })
      .returning();

    res.status(201).json({
      id: created.externalId,
      url: created.url,
      fileName: created.fileName,
      mimeType: created.mimeType,
      sizeBytes: created.sizeBytes
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to store uploaded image.');
  }
});

app.get('/api/media/:externalId', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(mediaAssets).where(eq(mediaAssets.externalId, extId)).limit(1);
    const asset = rows[0];
    if (!asset || !asset.dataBase64) {
      return res.redirect('/assets/images/hero_marketplace_banner_1794403414177.jpg');
    }
    if (asset.isPrivate) {
      const userRoles = new Set<string>(req.dbUser ? [req.dbUser.role, ...(req.dbUser.roles || [])] : []);
      const isKycStaff = ['master_super_admin', 'admin', 'kyc_verification_officer'].some(r => userRoles.has(r));
      if (!req.dbUser || (asset.uploaderUid !== req.dbUser.uid && !isKycStaff)) {
        return res.status(403).json({ error: 'এই প্রাইভেট ডকুমেন্ট দেখার অনুমতি আপনার নেই।' });
      }
      if (isKycStaff && asset.uploaderUid !== req.dbUser.uid) {
        await recordAuditLog({
          actorUid: req.dbUser.uid,
          actorRole: req.dbUser.role,
          action: 'view_private_kyc_media',
          targetTable: 'media_assets',
          targetId: extId,
          afterJson: { uploaderUid: asset.uploaderUid, entityType: asset.entityType }
        });
      }
      res.setHeader('Cache-Control', 'private, no-store');
    } else {
      const etag = `W/"${extId}-${asset.sizeBytes}"`;
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'public, max-age=604800');
      if (req.headers['if-none-match'] === etag) {
        return res.status(304).end();
      }
    }
    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType || 'image/jpeg');
    res.send(buffer);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to serve image.');
  }
});

app.get('/api/admin/media', requireAuth, requireRole(['master_super_admin', 'admin', 'content_moderator', 'kyc_verification_officer']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({
        id: mediaAssets.externalId,
        uploaderUid: mediaAssets.uploaderUid,
        fileName: mediaAssets.fileName,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        width: mediaAssets.width,
        height: mediaAssets.height,
        isPrivate: mediaAssets.isPrivate,
        isBlurred: mediaAssets.isBlurred,
        entityType: mediaAssets.entityType,
        entityId: mediaAssets.entityId,
        url: mediaAssets.url,
        isBroken: mediaAssets.isBroken,
        createdAt: mediaAssets.createdAt
      })
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt));

    // Scan local public/assets/images files as well
    const imgDir = path.join(publicDir, 'assets', 'images');
    let localFiles: string[] = [];
    if (fs.existsSync(imgDir)) {
      localFiles = fs.readdirSync(imgDir).filter(f => !f.startsWith('.'));
    }

    res.json({ mediaAssets: rows, localAssetCount: localFiles.length, localFiles });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch media assets.');
  }
});

// ---------------------------------------------------------------------------
// 8. INQUIRIES, SAVED LISTINGS & MASTER SUPER ADMIN SEARCH HISTORY
// ---------------------------------------------------------------------------

app.post('/api/inquiries', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.listingId || !b.senderName || !b.senderPhone) {
      return res.status(400).json({ error: 'নাম ও ফোন নম্বর আবশ্যক।' });
    }
    const extId = `inq_${Date.now()}`;
    const [created] = await db
      .insert(inquiries)
      .values({
        externalId: extId,
        inquiryType: b.inquiryType || 'classified',
        listingId: String(b.listingId),
        listingTitle: String(b.listingTitle || ''),
        ownerId: String(b.ownerId || ''),
        ownerName: String(b.ownerName || ''),
        ownerPhone: String(b.ownerPhone || ''),
        senderName: String(b.senderName).trim().slice(0, 100),
        senderPhone: String(b.senderPhone).trim().slice(0, 40),
        senderEmail: b.senderEmail ? String(b.senderEmail).trim().slice(0, 120) : null,
        senderDistrict: b.senderDistrict ? String(b.senderDistrict).trim().slice(0, 80) : null,
        proposedRentPaisa: b.proposedRentPaisa ? Number(b.proposedRentPaisa) : null,
        advanceAgreement: b.advanceAgreement ? String(b.advanceAgreement).slice(0, 160) : null,
        message: String(b.message || '').trim().slice(0, 1500)
      })
      .returning();
    res.status(201).json({ inquiry: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record inquiry.');
  }
});

app.post('/api/saved-listings', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const existing = await db
      .select()
      .from(savedListings)
      .where(and(eq(savedListings.userId, req.dbUser!.uid), eq(savedListings.listingId, String(b.listingId))))
      .limit(1);
    if (existing.length > 0) {
      return res.json({ saved: existing[0] });
    }
    const [created] = await db
      .insert(savedListings)
      .values({
        userId: req.dbUser!.uid,
        listingType: String(b.listingType || 'USED_PRODUCT'),
        listingId: String(b.listingId),
        listingTitle: String(b.listingTitle || '')
      })
      .returning();
    res.status(201).json({ saved: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save listing.');
  }
});

app.delete('/api/saved-listings/:listingId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const listingId = String(req.params.listingId);
    await db
      .delete(savedListings)
      .where(and(eq(savedListings.userId, req.dbUser!.uid), eq(savedListings.listingId, listingId)));
    res.json({ removed: true, listingId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to remove saved listing.');
  }
});

app.post('/api/blood-donors', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.name || !b.bloodGroup || !b.phone) {
      return res.status(400).json({ error: 'নাম, রক্তের গ্রুপ ও মোবাইল নম্বর আবশ্যক।' });
    }
    const extId = `donor_${Date.now()}`;
    const [created] = await db
      .insert(bloodDonors)
      .values({
        externalId: extId,
        userId: req.dbUser!.uid,
        name: String(b.name),
        bloodGroup: String(b.bloodGroup),
        phone: String(b.phone),
        division: String(b.division || 'Dhaka'),
        district: String(b.district || 'Dhaka'),
        upazila: String(b.upazila || 'Mirpur'),
        lastDonationDate: String(b.lastDonationDate || new Date().toISOString().slice(0, 10)),
        isAvailable: b.isAvailable !== false,
        totalDonations: Number(b.totalDonations || 1)
      })
      .returning();
    res.status(201).json({ donor: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to register blood donor.');
  }
});

app.get('/api/blood-requests', async (_req: Request, res: Response) => {
  try {
    const rows = await db.select().from(bloodDonationRequests).orderBy(desc(bloodDonationRequests.createdAt)).limit(50);
    res.json({ bloodRequests: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch blood donation requests.');
  }
});

app.post('/api/blood-requests', publicWriteLimiter, optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.patientName || !b.bloodGroup || !b.hospital || !b.contactPhone) {
      return res.status(400).json({ error: 'রোগীর নাম, রক্তের গ্রুপ, হাসপাতাল ও যোগাযোগের ফোন নম্বর আবশ্যক।' });
    }
    const extId = `breq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(bloodDonationRequests)
      .values({
        externalId: extId,
        requesterUid: req.dbUser?.uid || null,
        patientName: String(b.patientName).trim().slice(0, 120),
        bloodGroup: String(b.bloodGroup).trim(),
        hospital: String(b.hospital).trim().slice(0, 180),
        division: String(b.division || 'Dhaka'),
        district: String(b.district || 'Dhaka'),
        contactPhone: String(b.contactPhone).trim().slice(0, 40),
        unitsNeeded: Math.max(1, Math.min(20, Number(b.unitsNeeded || 1))),
        urgencyNote: b.urgencyNote ? String(b.urgencyNote).trim().slice(0, 500) : null,
        status: 'open'
      })
      .returning();
    res.status(201).json({ bloodRequest: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save blood donation request.');
  }
});

// Digital & Vendor Products (Restricted to Verified Vendors, Resellers & Staff)
app.post('/api/products', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin', 'vendor_manager'].some(r => userRoles.has(r));
    const hasVendorRole = ['approved_vendor', 'reseller'].some(r => userRoles.has(r));

    const approvedCapabilities = await db
      .select()
      .from(userRoleAssignments)
      .where(
        and(
          eq(userRoleAssignments.uid, req.dbUser!.uid),
          eq(userRoleAssignments.status, 'approved')
        )
      );
    const hasApprovedVendorCapability = approvedCapabilities.some(c => ['approved_vendor', 'reseller'].includes(c.role));

    if (!isAdmin && !hasVendorRole && !hasApprovedVendorCapability) {
      return res.status(403).json({
        error: 'ডিজিটাল মার্কেটপ্লেসে পণ্য যুক্ত করতে অনুমোদিত ভেন্ডর বা রিসেলার অ্যাকাউন্ট আবশ্যক।'
      });
    }

    const b = req.body || {};
    if (!b.title || !b.description || !Number.isFinite(Number(b.pricePaisa))) {
      return res.status(400).json({ error: 'পণ্যের শিরোনাম, মূল্য ও বিবরণ আবশ্যক।' });
    }
    const extId = `prod_${Date.now()}`;
    const coverImage =
      sanitizeSafeImageUrl(b.coverImage) || '/assets/images/new_smart_gadgets_1794510851912.jpg';

    const [created] = await db
      .insert(digitalProducts)
      .values({
        externalId: extId,
        vendorId: req.dbUser!.uid,
        vendorName: req.dbUser!.name,
        isPlatformOwned: isAdmin && Boolean(b.isPlatformOwned),
        title: String(b.title).trim(),
        slug: b.slug ? String(b.slug) : createSlug(String(b.title), extId.slice(-5)),
        category: String(b.category || 'new_goods'),
        description: String(b.description),
        features: Array.isArray(b.features) ? b.features.map(String) : [],
        version: String(b.version || '1.0.0'),
        coverImage,
        previewImages: sanitizeImageArray(b.previewImages, [coverImage]),
        livePreviewUrl: b.livePreviewUrl ? sanitizeSafeUrl(b.livePreviewUrl, false) : null,
        pricePaisa: Math.max(0, Math.round(Number(b.pricePaisa))),
        discountPricePaisa: b.discountPricePaisa ? Math.max(0, Math.round(Number(b.discountPricePaisa))) : null,
        licenseTiers: Array.isArray(b.licenseTiers) ? b.licenseTiers : [],
        fileSizeMb: Number(b.fileSizeMb || 24.5),
        fileFormat: String(b.fileFormat || 'ZIP / ফিজিক্যাল প্যাকেজ'),
        status: isAdmin ? 'approved' : 'pending',
        resellAllowed: b.resellAllowed !== false,
        dropshipAllowed: Boolean(b.dropshipAllowed),
        isDemo: false
      })
      .returning();

    res.status(201).json({ product: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create marketplace product.');
  }
});

app.patch('/api/products/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(digitalProducts).where(eq(digitalProducts.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'পণ্য পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin', 'vendor_manager'].some(r => userRoles.has(r));
    if (existing.vendorId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই পণ্য সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.pricePaisa === 'number') updates.pricePaisa = Math.max(0, Math.round(b.pricePaisa));
    if (typeof b.coverImage === 'string' && b.coverImage.trim()) {
      const safeCover = sanitizeSafeImageUrl(b.coverImage);
      if (safeCover) updates.coverImage = safeCover;
    }
    if (Array.isArray(b.previewImages)) updates.previewImages = sanitizeImageArray(b.previewImages, existing.previewImages);
    if (typeof b.status === 'string' && isAdmin) updates.status = b.status;

    const [updated] = await db
      .update(digitalProducts)
      .set(updates)
      .where(eq(digitalProducts.externalId, extId))
      .returning();
    res.json({ product: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update product.');
  }
});

// Authoritative Server-Side Checkout — Supports 100% Free Mode (৳0 Instant Unlock & Download) as well as Paid Checkout
app.post('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!Array.isArray(b.items) || b.items.length === 0) {
      return res.status(400).json({ error: 'অর্ডার আইটেম পাওয়া যায়নি।' });
    }
    const requestedMethod = String(b.paymentMethod || 'free_access').toLowerCase();
    const allowedMethods = new Set(['free_access', 'bkash', 'nagad', 'rocket', 'sslcommerz', 'bank_transfer', 'wallet_balance']);
    if (!allowedMethods.has(requestedMethod)) {
      return res.status(400).json({ error: 'অকার্যকর পেমেন্ট মেথড নির্বাচন করা হয়েছে।' });
    }

    const orderNo = `ORD-${Date.now().toString().slice(-6)}`;
    const affiliateCode = typeof b.affiliateRef === 'string' ? b.affiliateRef.trim() : '';

    const result = await db.transaction(async tx => {
      const [settingsRow] = await tx
        .select()
        .from(systemSettingsTable)
        .where(eq(systemSettingsTable.configKey, 'primary_settings'))
        .limit(1);
      const settingsPayload = (settingsRow?.payload || INITIAL_SETTINGS) as Record<string, unknown>;
      const isPlatformFreeMode = settingsPayload.platformFreeMode !== false;
      const paymentMethod = isPlatformFreeMode ? 'free_access' : requestedMethod;
      const isFreeAccess = paymentMethod === 'free_access' || isPlatformFreeMode;
      const txRef = isFreeAccess
        ? `FREE-${orderNo}`
        : String(b.transactionReference || '').trim();

      if (!isFreeAccess && paymentMethod !== 'wallet_balance' && (!txRef || txRef.length < 4)) {
        return { error: 'বৈধ ট্রানজেকশন রেফারেন্স নম্বর (TxID) প্রদান করুন।', status: 400 as const };
      }

      const gwStatus = getGatewayStatus();
      const isWalletPay = !isFreeAccess && paymentMethod === 'wallet_balance';
      const isVerifiedGateway = isFreeAccess || isWalletPay;

      const globalCommPercent = Number(settingsPayload.globalCommissionPercent ?? 10);
      const merchantTarget = isFreeAccess
        ? 'FREE_PLATFORM_ACCESS'
        : paymentMethod === 'bkash'
        ? String(settingsPayload.merchantBkash || '')
        : paymentMethod === 'nagad'
        ? String(settingsPayload.merchantNagad || '')
        : paymentMethod === 'rocket'
        ? String(settingsPayload.merchantRocket || '')
        : 'SSLCOMMERZ_GATEWAY';

      const allRules = await tx.select().from(commissionRules);

      let affiliateUser: { uid: string; name: string } | null = null;
      if (affiliateCode && !isFreeAccess) {
        const [aff] = await tx.select().from(users).where(eq(users.referralCode, affiliateCode)).limit(1);
        if (aff && aff.uid !== req.dbUser!.uid) {
          affiliateUser = { uid: aff.uid, name: aff.name };
        }
      }

      const authoritativeItems: {
        id: string;
        productId: string;
        productTitle: string;
        vendorId: string;
        isPlatformOwned: boolean;
        licenseTier: string;
        unitPricePaisa: number;
        appliedCommissionRate: number;
        platformCommissionPaisa: number;
        vendorEarningPaisa: number;
        affiliateId?: string;
        affiliateCommissionPaisa?: number;
      }[] = [];

      let totalAmountPaisa = 0;
      let totalCommPaisa = 0;
      let totalVendorEarnPaisa = 0;

      for (const rawItem of b.items as Record<string, unknown>[]) {
        const prodId = String(rawItem.productId || '').trim();
        const selectedTier = String(rawItem.licenseTier || rawItem.selectedLicense || 'personal');
        if (!prodId) {
          return { error: 'অর্ডার আইটেমে পণ্যের আইডি অনুমোদিত নয়।', status: 400 as const };
        }
        const [prod] = await tx.select().from(digitalProducts).where(eq(digitalProducts.externalId, prodId)).limit(1);
        if (!prod || prod.status !== 'approved') {
          return { error: `পণ্য (${prodId}) পাওয়া যায়নি বা অনুমোদিত নয়।`, status: 404 as const };
        }

        const tiers = Array.isArray(prod.licenseTiers) ? (prod.licenseTiers as Record<string, unknown>[]) : [];
        const matchedTier = tiers.find(t => String(t.tier) === selectedTier);
        const authoritativeUnitPrice = isFreeAccess
          ? 0
          : matchedTier
          ? Math.max(0, Math.round(Number(matchedTier.pricePaisa || 0)))
          : Math.max(0, Math.round(Number(prod.discountPricePaisa || prod.pricePaisa)));

        const commRate = isFreeAccess ? 0 : computeServerCommissionRate(prod, allRules, globalCommPercent);
        const platformCommissionPaisa = isFreeAccess
          ? 0
          : prod.isPlatformOwned
          ? authoritativeUnitPrice
          : Math.round((authoritativeUnitPrice * commRate) / 100);
        const affiliateCommissionPaisa =
          !isFreeAccess && affiliateUser && !prod.isPlatformOwned ? Math.round(authoritativeUnitPrice * 0.05) : 0;
        const vendorEarningPaisa = isFreeAccess
          ? 0
          : prod.isPlatformOwned
          ? 0
          : Math.max(0, authoritativeUnitPrice - platformCommissionPaisa - affiliateCommissionPaisa);

        totalAmountPaisa += authoritativeUnitPrice;
        totalCommPaisa += platformCommissionPaisa;
        totalVendorEarnPaisa += vendorEarningPaisa;

        authoritativeItems.push({
          id: `oi_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          productId: prod.externalId,
          productTitle: prod.title,
          vendorId: prod.vendorId,
          isPlatformOwned: prod.isPlatformOwned,
          licenseTier: selectedTier,
          unitPricePaisa: authoritativeUnitPrice,
          appliedCommissionRate: commRate,
          platformCommissionPaisa,
          vendorEarningPaisa,
          ...(affiliateUser && affiliateCommissionPaisa > 0
            ? { affiliateId: affiliateUser.uid, affiliateCommissionPaisa }
            : {})
        });
      }

      if (!isFreeAccess && totalAmountPaisa <= 0) {
        return { error: 'অর্ডার মোট মূল্য শূন্য হতে পারে না।', status: 400 as const };
      }

      if (isWalletPay && totalAmountPaisa > 0) {
        const [buyer] = await tx.select().from(users).where(eq(users.uid, req.dbUser!.uid)).limit(1);
        if (!buyer || buyer.walletBalancePaisa < totalAmountPaisa) {
          return { error: 'আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।', status: 400 as const };
        }
        await tx
          .update(users)
          .set({ walletBalancePaisa: buyer.walletBalancePaisa - totalAmountPaisa })
          .where(eq(users.uid, req.dbUser!.uid));
      }

      const initialOrderStatus = isVerifiedGateway ? 'verified' : 'pending_manual_verification';
      const tokens = authoritativeItems.map(item => ({
        productId: item.productId,
        token: isVerifiedGateway
          ? `AKH-DL-${Math.random().toString(36).slice(2, 10).toUpperCase()}`
          : 'LOCKED_PENDING_VERIFICATION',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        downloadCount: 0,
        maxDownloads: isFreeAccess ? 100 : 5,
        locked: !isVerifiedGateway
      }));

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          externalId: orderNo,
          orderNumber: orderNo,
          customerId: req.dbUser!.uid,
          customerName: req.dbUser!.name,
          customerEmail: req.dbUser!.email,
          items: authoritativeItems,
          totalAmountPaisa,
          commissionPaisa: totalCommPaisa,
          vendorEarningPaisa: totalVendorEarnPaisa,
          paymentMethod,
          paymentStatus: initialOrderStatus,
          transactionReference: txRef,
          verifiedBy: isFreeAccess ? 'system_free_access' : isWalletPay ? 'system_wallet' : null,
          verifiedAt: isVerifiedGateway ? new Date().toISOString() : null,
          downloadTokens: tokens
        })
        .returning();

      const [paymentTx] = await tx
        .insert(paymentTransactions)
        .values({
          externalId: `ptx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          moduleType: 'order',
          referenceId: orderNo,
          payerUid: req.dbUser!.uid,
          gateway: paymentMethod,
          amountPaisa: totalAmountPaisa,
          feePaisa: 0,
          netPaisa: totalAmountPaisa,
          status: isVerifiedGateway ? 'verified' : 'pending_manual_verification',
          txRef,
          merchantTarget,
          verifiedBy: isFreeAccess ? 'system_free_access' : isWalletPay ? 'system_wallet' : null,
          verifiedAt: isVerifiedGateway ? new Date().toISOString() : null
        })
        .returning();

      const createdLedger = [];
      if (isVerifiedGateway) {
        for (const item of authoritativeItems) {
          await tx
            .update(digitalProducts)
            .set({ salesCount: sql`${digitalProducts.salesCount} + 1`, updatedAt: new Date() })
            .where(eq(digitalProducts.externalId, item.productId));

          if (!isFreeAccess && item.vendorEarningPaisa > 0 && !item.isPlatformOwned) {
            await tx
              .update(users)
              .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${item.vendorEarningPaisa}` })
              .where(eq(users.uid, item.vendorId));
          }
          if (!isFreeAccess && item.affiliateId && item.affiliateCommissionPaisa && item.affiliateCommissionPaisa > 0) {
            await tx
              .update(users)
              .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${item.affiliateCommissionPaisa}` })
              .where(eq(users.uid, item.affiliateId));
          }
        }

        if (!isFreeAccess && totalAmountPaisa > 0) {
          const [saleEntry] = await tx
            .insert(financialLedger)
            .values({
              externalId: `led_${Date.now()}_sale`,
              entryType: 'sale',
              debitAccount: 'Customer Wallet Balance',
              creditAccount: 'Platform Gross Revenue',
              amountPaisa: totalAmountPaisa,
              referenceId: orderNo,
              notes: `Wallet checkout (${orderNo})`,
              isAudited: true
            })
            .returning();
          createdLedger.push(saleEntry);

          if (totalCommPaisa > 0) {
            const [commEntry] = await tx
              .insert(financialLedger)
              .values({
                externalId: `led_${Date.now()}_comm`,
                entryType: 'commission_split',
                debitAccount: 'Platform Gross Revenue',
                creditAccount: 'Platform Net Treasury',
                amountPaisa: totalCommPaisa,
                referenceId: orderNo,
                notes: `Platform commission split for ${orderNo}`,
                isAudited: true
              })
              .returning();
            createdLedger.push(commEntry);
          }
        }
      }

      return {
        order: createdOrder,
        paymentTransaction: paymentTx,
        ledgerEntries: createdLedger,
        autoPaymentActive: gwStatus.autoPaymentActive
      };
    });

    if ('error' in result && result.error) {
      return res.status(result.status ?? 400).json({ error: result.error });
    }

    // Record free service claim event for authentic Visitor/Service Receiver analytics
    const { ipHash, ipRegion, deviceType, userAgent } = extractClientIpAndRegion(req);
    await db
      .insert(siteVisitorEvents)
      .values({
        externalId: `ord_vis_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        visitorKey: req.dbUser!.uid,
        userUid: req.dbUser!.uid,
        userPhone: req.dbUser!.phone || null,
        eventType: 'free_order',
        path: '/api/orders',
        viewName: 'marketplace',
        ipHash,
        ipRegion,
        division: req.dbUser!.lastDivision || null,
        district: req.dbUser!.lastDistrict || null,
        deviceType,
        userAgent,
        referrer: ''
      })
      .catch(() => {});

    res.status(201).json(result);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save order.');
  }
});

// Real Package ZIP Download Endpoint (Streams authentic .zip archive via JSZip & tracks genuine download counts)
app.get('/api/orders/:orderExternalId/download/:productExternalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const orderExtId = String(req.params.orderExternalId || '').trim();
    const productExtId = String(req.params.productExternalId || '').trim();
    const [order] = await db.select().from(orders).where(eq(orders.externalId, orderExtId)).limit(1);
    if (!order) {
      return res.status(404).json({ error: 'অর্ডার পাওয়া যায়নি।' });
    }

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'super_admin', 'admin'].some(r => userRoles.has(r));
    if (order.customerId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই ডাউনলোড প্যাকেজ ব্যবহারের অনুমতি আপনার নেই।' });
    }
    if (!['verified', 'successful'].includes(order.paymentStatus)) {
      return res.status(403).json({ error: 'ডাউনলোডের আগে অনুমোদন সম্পন্ন হতে হবে।' });
    }

    const [product] = await db.select().from(digitalProducts).where(eq(digitalProducts.externalId, productExtId)).limit(1);
    if (!product) {
      return res.status(404).json({ error: 'ডিজিটাল পণ্য পাওয়া যায়নি।' });
    }

    // Increment downloadCount inside downloadTokens
    const rawTokens = Array.isArray(order.downloadTokens) ? (order.downloadTokens as Record<string, unknown>[]) : [];
    let matchedToken = '';
    const updatedTokens = rawTokens.map(tk => {
      if (String(tk.productId) === productExtId) {
        matchedToken = String(tk.token || `AKH-${orderExtId}`);
        return { ...tk, downloadCount: Number(tk.downloadCount || 0) + 1 };
      }
      return tk;
    });
    await db.update(orders).set({ downloadTokens: updatedTokens }).where(eq(orders.externalId, orderExtId));

    // Record real download event in visitor counter
    const { ipHash, ipRegion, deviceType, userAgent } = extractClientIpAndRegion(req);
    await db
      .insert(siteVisitorEvents)
      .values({
        externalId: `dl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        visitorKey: req.dbUser!.uid,
        userUid: req.dbUser!.uid,
        userPhone: req.dbUser!.phone || null,
        eventType: 'download',
        path: `/download/${product.slug}`,
        viewName: 'marketplace',
        ipHash,
        ipRegion,
        division: req.dbUser!.lastDivision || null,
        district: req.dbUser!.lastDistrict || null,
        deviceType,
        userAgent,
        referrer: ''
      })
      .catch(() => {});

    const zip = new JSZip();
    const safeFileBase = (product.slug || product.externalId).replace(/[^a-zA-Z0-9_-]/g, '-');
    zip.file(
      'README.txt',
      [
        `Akhanei.Com — Free Official Digital Resource Package`,
        `===================================================`,
        `Title: ${product.title}`,
        `Category: ${product.category}`,
        `Version: ${product.version}`,
        `Vendor / Publisher: ${product.vendorName}`,
        `Order Number: ${order.orderNumber}`,
        `Licensed User: ${req.dbUser!.name} (${req.dbUser!.phone || req.dbUser!.email})`,
        `License Key: ${matchedToken || 'FREE-COMMUNITY-LICENSE'}`,
        `Downloaded At: ${new Date().toISOString()}`,
        ``,
        `Description:`,
        product.description,
        ``,
        `Included Features:`,
        ...(Array.isArray(product.features) ? product.features.map((f, idx) => `${idx + 1}. ${f}`) : []),
        ``,
        `Portal Support: https://akhanei.com | Email: info.akhanei@gmail.com`
      ].join('\n')
    );

    zip.file(
      'manifest.json',
      JSON.stringify(
        {
          platform: 'Akhanei.Com',
          orderNumber: order.orderNumber,
          productId: product.externalId,
          slug: product.slug,
          title: product.title,
          category: product.category,
          version: product.version,
          fileFormat: product.fileFormat,
          freePlatformMode: true,
          features: product.features,
          downloadedAt: new Date().toISOString(),
          user: { uid: req.dbUser!.uid, name: req.dbUser!.name, phone: req.dbUser!.phone }
        },
        null,
        2
      )
    );

    zip.file(
      'guide/quick-start.html',
      `<!DOCTYPE html>
<html lang="bn">
<head><meta charset="utf-8" /><title>${escapeHtmlAttr(product.title)} — Akhanei.Com</title>
<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;line-height:1.65;color:#0F172A}h1{color:#0B2545}code{background:#F1F5F9;padding:2px 6px;border-radius:4px}</style>
</head>
<body>
  <h1>${escapeHtmlAttr(product.title)}</h1>
  <p><strong>অর্ডার নম্বর:</strong> <code>${escapeHtmlAttr(order.orderNumber)}</code> | <strong>লাইসেন্স:</strong> <code>${escapeHtmlAttr(matchedToken || 'FREE-ACCESS')}</code></p>
  <p>${escapeHtmlAttr(product.description)}</p>
  <h2>বৈশিষ্ট্যসমূহ</h2>
  <ul>${(Array.isArray(product.features) ? product.features : []).map(f => `<li>${escapeHtmlAttr(String(f))}</li>`).join('')}</ul>
  <p>আরও ফ্রি টুলস ও রিসোর্সের জন্য ভিজিট করুন: <a href="https://akhanei.com">Akhanei.Com</a></p>
</body>
</html>`
    );

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileBase}-akhanei.zip"`);
    res.send(zipBuffer);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'ফাইল ডাউনলোড তৈরি করা যায়নি।');
  }
});

// Finance Manager & Master Super Admin Payment Verification Queue
app.patch(
  '/api/admin/payments/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'finance_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const action = req.body?.action === 'verify' || req.body?.status === 'verified' ? 'verified' : 'rejected';
      const rejectionReason = String(req.body?.reason || 'ট্রানজেকশন রেফারেন্স মেলেনি বা পেমেন্ট পাওয়া যায়নি');
      const nowIso = new Date().toISOString();

      const result = await db.transaction(async tx => {
        const [ptx] = await tx
          .select()
          .from(paymentTransactions)
          .where(eq(paymentTransactions.externalId, extId))
          .limit(1);
        if (!ptx) return { error: 'পেমেন্ট লেনদেন পাওয়া যায়নি।', status: 404 as const };
        if (ptx.status === 'verified' || ptx.status === 'refunded') {
          return { error: 'এই পেমেন্ট ইতিমধ্যে যাচাই বা রিফান্ড সম্পন্ন হয়েছে।', status: 409 as const };
        }

        const [updatedTx] = await tx
          .update(paymentTransactions)
          .set({
            status: action,
            verifiedBy: req.dbUser!.uid,
            verifiedAt: nowIso,
            rejectionReason: action === 'rejected' ? rejectionReason : null
          })
          .where(eq(paymentTransactions.externalId, extId))
          .returning();

        const createdLedger = [];

        if (ptx.moduleType === 'order') {
          const [ord] = await tx.select().from(orders).where(eq(orders.externalId, ptx.referenceId)).limit(1);
          if (ord) {
            if (action === 'verified') {
              const items = (Array.isArray(ord.items) ? ord.items : []) as Record<string, unknown>[];
              const unlockedTokens = items.map(it => ({
                productId: String(it.productId || ''),
                token: `AKH-DL-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                downloadCount: 0,
                maxDownloads: 5,
                locked: false
              }));

              await tx
                .update(orders)
                .set({
                  paymentStatus: 'verified',
                  verifiedBy: req.dbUser!.uid,
                  verifiedAt: nowIso,
                  downloadTokens: unlockedTokens
                })
                .where(eq(orders.externalId, ord.externalId));

              const [saleEntry] = await tx
                .insert(financialLedger)
                .values({
                  externalId: `led_${Date.now()}_sale`,
                  entryType: 'sale',
                  debitAccount: `Merchant ${ptx.gateway.toUpperCase()}`,
                  creditAccount: 'Platform Gross Revenue',
                  amountPaisa: ord.totalAmountPaisa,
                  referenceId: ord.orderNumber,
                  notes: `Admin verified order payment (${ptx.txRef})`,
                  isAudited: true
                })
                .returning();
              createdLedger.push(saleEntry);

              for (const item of items) {
                const prodId = String(item.productId || '');
                const vendorId = String(item.vendorId || '');
                const isPlat = Boolean(item.isPlatformOwned);
                const vendorEarn = Math.max(0, Math.round(Number(item.vendorEarningPaisa || 0)));
                const affId = item.affiliateId ? String(item.affiliateId) : '';
                const affComm = Math.max(0, Math.round(Number(item.affiliateCommissionPaisa || 0)));

                if (prodId) {
                  await tx
                    .update(digitalProducts)
                    .set({ salesCount: sql`${digitalProducts.salesCount} + 1`, updatedAt: new Date() })
                    .where(eq(digitalProducts.externalId, prodId));
                }
                if (vendorId && vendorEarn > 0 && !isPlat) {
                  await tx
                    .update(users)
                    .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${vendorEarn}` })
                    .where(eq(users.uid, vendorId));
                }
                if (affId && affComm > 0) {
                  await tx
                    .update(users)
                    .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${affComm}` })
                    .where(eq(users.uid, affId));
                }
              }

              if ((ord.commissionPaisa || 0) > 0) {
                const [commEntry] = await tx
                  .insert(financialLedger)
                  .values({
                    externalId: `led_${Date.now()}_comm`,
                    entryType: 'commission_split',
                    debitAccount: 'Platform Gross Revenue',
                    creditAccount: 'Platform Net Treasury',
                    amountPaisa: ord.commissionPaisa,
                    referenceId: ord.orderNumber,
                    notes: `Commission split for verified order ${ord.orderNumber}`,
                    isAudited: true
                  })
                  .returning();
                createdLedger.push(commEntry);
              }
            } else {
              await tx
                .update(orders)
                .set({ paymentStatus: 'rejected', verifiedBy: req.dbUser!.uid, verifiedAt: nowIso })
                .where(eq(orders.externalId, ord.externalId));
            }
          }
        } else if (ptx.moduleType === 'ad_booking') {
          const [ab] = await tx.select().from(adBookings).where(eq(adBookings.externalId, ptx.referenceId)).limit(1);
          if (ab) {
            if (action === 'verified') {
              await tx
                .update(adBookings)
                .set({ status: 'awaiting_creative_review' })
                .where(eq(adBookings.externalId, ab.externalId));
              const [adLed] = await tx
                .insert(financialLedger)
                .values({
                  externalId: `led_${Date.now()}_adv`,
                  entryType: 'ad_booking_revenue',
                  debitAccount: `Merchant ${ptx.gateway.toUpperCase()}`,
                  creditAccount: 'Platform Ad Revenue',
                  amountPaisa: ab.totalPricePaisa,
                  referenceId: ab.bookingCode,
                  notes: `Verified Paid Ad Slot Booking (${ptx.txRef})`,
                  isAudited: true
                })
                .returning();
              createdLedger.push(adLed);
            } else {
              await tx
                .update(adBookings)
                .set({ status: 'rejected', rejectionReason })
                .where(eq(adBookings.externalId, ab.externalId));
            }
          }
        }

        return { paymentTransaction: updatedTx, ledgerEntries: createdLedger, oldStatus: ptx.status };
      });

      if ('error' in result && result.error) {
        return res.status(result.status ?? 400).json({ error: result.error });
      }

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `payment_${action}`,
        targetTable: 'payment_transactions',
        targetId: extId,
        beforeJson: { status: result.oldStatus },
        afterJson: { status: action }
      });

      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate payment transaction.');
    }
  }
);

// Refund Requests + Atomic Ledger Reversal
app.post('/api/refunds', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const referenceType = b.referenceType === 'ad_booking' ? 'ad_booking' : 'order';
    const referenceId = String(b.referenceId || '').trim();
    const reason = String(b.reason || '').trim();
    if (!referenceId || reason.length < 5) {
      return res.status(400).json({ error: 'অর্ডার/বুকিং আইডি ও কমপক্ষে ৫ অক্ষরের রিফান্ডের কারণ লিখুন।' });
    }

    const existingPending = await db
      .select()
      .from(refundRequests)
      .where(and(eq(refundRequests.referenceId, referenceId), eq(refundRequests.status, 'pending')))
      .limit(1);
    if (existingPending.length > 0) {
      return res.status(409).json({ error: 'এই লেনদেনের জন্য ইতিমধ্যে একটি রিফান্ড আবেদন পর্যালোচনাধীন রয়েছে।' });
    }

    let amountPaisa = 0;
    if (referenceType === 'order') {
      const [ord] = await txSelectOrder(referenceId);
      if (!ord || ord.customerId !== req.dbUser!.uid) {
        return res.status(404).json({ error: 'আপনার সংশ্লিষ্ট অর্ডারটি পাওয়া যায়নি।' });
      }
      if (!['verified', 'successful'].includes(ord.paymentStatus)) {
        return res.status(400).json({ error: 'শুধুমাত্র ভেরিফাইড পেমেন্ট অর্ডারে রিফান্ড আবেদন করা যাবে।' });
      }
      amountPaisa = ord.totalAmountPaisa;
    } else {
      const [ab] = await db.select().from(adBookings).where(eq(adBookings.externalId, referenceId)).limit(1);
      if (!ab || ab.advertiserId !== req.dbUser!.uid) {
        return res.status(404).json({ error: 'আপনার বিজ্ঞাপন বুকিংটি পাওয়া যায়নি।' });
      }
      amountPaisa = ab.totalPricePaisa;
    }

    const extId = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(refundRequests)
      .values({
        externalId: extId,
        referenceType,
        referenceId,
        requesterUid: req.dbUser!.uid,
        amountPaisa,
        reason
      })
      .returning();

    res.status(201).json({ refund: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit refund request.');
  }
});

async function txSelectOrder(referenceId: string) {
  return db.select().from(orders).where(eq(orders.externalId, referenceId)).limit(1);
}

app.patch(
  '/api/admin/refunds/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'finance_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const status = req.body?.status === 'approved' ? 'approved' : 'rejected';
      const nowIso = new Date().toISOString();

      const result = await db.transaction(async tx => {
        const [existing] = await tx.select().from(refundRequests).where(eq(refundRequests.externalId, extId)).limit(1);
        if (!existing) return { error: 'রিফান্ড আবেদন পাওয়া যায়নি।', status: 404 as const };
        if (existing.status !== 'pending') {
          return { error: 'এই রিফান্ড আবেদন ইতিমধ্যে নিষ্পত্তি হয়েছে।', status: 409 as const };
        }

        let ledgerReversalId: string | null = null;
        if (status === 'approved') {
          ledgerReversalId = `led_${Date.now()}_rev`;
          await tx.insert(financialLedger).values({
            externalId: ledgerReversalId,
            entryType: 'refund_reversal',
            debitAccount: 'Platform Gross Revenue',
            creditAccount: `Customer Refund Payable (${existing.requesterUid})`,
            amountPaisa: existing.amountPaisa,
            referenceId: existing.referenceId,
            notes: `Approved refund reversal for ${existing.referenceType} ${existing.referenceId}: ${existing.reason}`,
            isAudited: true
          });

          if (existing.referenceType === 'order') {
            const [ord] = await tx.select().from(orders).where(eq(orders.externalId, existing.referenceId)).limit(1);
            if (ord) {
              const items = (Array.isArray(ord.items) ? ord.items : []) as Record<string, unknown>[];
              for (const it of items) {
                const vendorId = String(it.vendorId || '');
                const vEarn = Math.max(0, Math.round(Number(it.vendorEarningPaisa || 0)));
                if (vendorId && vEarn > 0 && !it.isPlatformOwned) {
                  await tx
                    .update(users)
                    .set({ walletBalancePaisa: sql`GREATEST(0, ${users.walletBalancePaisa} - ${vEarn})` })
                    .where(eq(users.uid, vendorId));
                }
              }
              await tx
                .update(orders)
                .set({
                  paymentStatus: 'refunded',
                  downloadTokens: items.map(it => ({
                    productId: String(it.productId || ''),
                    token: 'LOCKED_REFUNDED',
                    expiresAt: nowIso,
                    downloadCount: 0,
                    maxDownloads: 0,
                    locked: true
                  }))
                })
                .where(eq(orders.externalId, ord.externalId));
            }
          } else if (existing.referenceType === 'ad_booking') {
            await tx
              .update(adBookings)
              .set({ status: 'cancelled' })
              .where(eq(adBookings.externalId, existing.referenceId));
          }

          await tx
            .update(paymentTransactions)
            .set({ status: 'refunded' })
            .where(eq(paymentTransactions.referenceId, existing.referenceId));
        }

        const [updated] = await tx
          .update(refundRequests)
          .set({
            status,
            reviewedBy: req.dbUser!.uid,
            reviewedAt: nowIso,
            ledgerReversalId
          })
          .where(eq(refundRequests.externalId, extId))
          .returning();

        return { refund: updated };
      });

      if ('error' in result && result.error) {
        return res.status(result.status ?? 400).json({ error: result.error });
      }

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `refund_${status}`,
        targetTable: 'refund_requests',
        targetId: extId,
        afterJson: { status, ledgerReversalId: result.refund?.ledgerReversalId ?? null }
      });

      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate refund request.');
    }
  }
);

// Commission Rules (Admin / Finance Manager)
app.post('/api/admin/commissions', requireAuth, requireRole(['master_super_admin', 'admin', 'finance_manager']), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const ratePercent = Number(b.ratePercent);
    if (!b.scope || !b.targetName || !Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 90) {
      return res.status(400).json({ error: 'কমিশন রেট ০ থেকে ৯০% এর মধ্যে ও সঠিক স্কোপ আবশ্যক।' });
    }
    const extId = `comm_${Date.now()}`;
    const [created] = await db
      .insert(commissionRules)
      .values({
        externalId: extId,
        scope: String(b.scope),
        targetId: b.targetId ? String(b.targetId) : null,
        targetName: String(b.targetName),
        ratePercent,
        effectiveFrom: String(b.effectiveFrom || new Date().toISOString()),
        notes: String(b.notes || ''),
        isActive: b.isActive !== false
      })
      .returning();
    res.status(201).json({ commissionRule: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create commission rule.');
  }
});

app.patch('/api/admin/commissions/:externalId', requireAuth, requireRole(['master_super_admin', 'admin', 'finance_manager']), async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const ratePercent = Number(req.body?.ratePercent);
    if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 90) {
      return res.status(400).json({ error: 'কমিশন রেট ০ থেকে ৯০% এর মধ্যে হতে হবে।' });
    }
    const [updated] = await db
      .update(commissionRules)
      .set({ ratePercent, effectiveFrom: new Date().toISOString() })
      .where(eq(commissionRules.externalId, extId))
      .returning();
    if (!updated) return res.status(404).json({ error: 'কমিশন রুল পাওয়া যায়নি।' });
    res.json({ commissionRule: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update commission rule.');
  }
});

// Self-Service Organization Paid Ad Bookings + Server Overlap Validation + Admin Approval Gate
app.post('/api/ad-bookings', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const reqStart = new Date(String(b.startDate || '')).getTime();
    const reqEnd = new Date(String(b.endDate || '')).getTime();
    if (!Number.isFinite(reqStart) || !Number.isFinite(reqEnd) || reqEnd < reqStart) {
      return res.status(400).json({ error: 'বিজ্ঞাপন প্রচারণার বৈধ শুরুর এবং শেষ তারিখ দিন।' });
    }
    const safeBannerUrl = sanitizeSafeUrl(b.bannerImageUrl, true);
    const safeTargetUrl = sanitizeSafeUrl(b.targetUrl, false);
    if (!safeBannerUrl || !safeTargetUrl) {
      return res.status(400).json({ error: 'বৈধ ব্যানার ছবি ও http/https ল্যান্ডিং URL আবশ্যক।' });
    }

    const [dbPlacement] = await db
      .select()
      .from(adPlacementsTable)
      .where(eq(adPlacementsTable.externalId, String(b.placementId || '')))
      .limit(1);
    const placement = dbPlacement || INITIAL_AD_PLACEMENTS.find(p => p.id === b.placementId);
    if (!placement || placement.isActive === false) {
      return res.status(404).json({ error: 'বিজ্ঞাপন স্লট পাওয়া যায়নি বা সাময়িক বন্ধ রয়েছে।' });
    }

    const totalDays = Math.max(1, Math.ceil((reqEnd - reqStart) / (1000 * 60 * 60 * 24)) + 1);
    const totalPricePaisa = totalDays * Number(placement.pricePerDayPaisa);
    const extId = `ADV-${Date.now().toString().slice(-6)}`;
    const txRef = String(b.txRef || b.transactionReference || '').trim();
    if (!txRef || txRef.length < 4) {
      return res.status(400).json({ error: 'বৈধ পেমেন্ট ট্রানজেকশন রেফারেন্স নম্বর (TrxID) দিন।' });
    }

    const organizationName = String(b.organizationName || req.dbUser!.name || '').trim().slice(0, 120);
    const contactPhone = String(b.contactPhone || req.dbUser!.phone || '').trim().slice(0, 40);

    const result = await db.transaction(async tx => {
      const existingBookings = await tx
        .select()
        .from(adBookings)
        .where(eq(adBookings.placementId, String(b.placementId)));
      const conflicts = existingBookings.filter(item => {
        if (['cancelled', 'rejected', 'completed'].includes(item.status)) return false;
        const eStart = new Date(item.startDate).getTime();
        const eEnd = new Date(item.endDate).getTime();
        return reqStart <= eEnd && reqEnd >= eStart;
      });
      if (conflicts.length >= placement.maxConcurrentAds) {
        return { conflict: true as const };
      }

      const [created] = await tx
        .insert(adBookings)
        .values({
          externalId: extId,
          bookingCode: extId,
          advertiserId: req.dbUser!.uid,
          advertiserName: organizationName || req.dbUser!.name,
          organizationName: organizationName || req.dbUser!.name,
          contactPhone: contactPhone || null,
          placementId: String(b.placementId),
          placementName: placement.name,
          startDate: String(b.startDate),
          endDate: String(b.endDate),
          totalDays,
          totalPricePaisa,
          bannerImageUrl: safeBannerUrl,
          targetUrl: safeTargetUrl,
          status: 'awaiting_payment',
          impressions: 0,
          clicks: 0,
          paymentMethod: String(b.paymentMethod || 'bkash'),
          transactionReference: txRef
        })
        .returning();

      const [ptx] = await tx
        .insert(paymentTransactions)
        .values({
          externalId: `ptx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          moduleType: 'ad_booking',
          referenceId: extId,
          payerUid: req.dbUser!.uid,
          gateway: String(b.paymentMethod || 'bkash'),
          amountPaisa: totalPricePaisa,
          feePaisa: 0,
          netPaisa: totalPricePaisa,
          status: 'pending_manual_verification',
          txRef,
          merchantTarget: 'PLATFORM_AD_TREASURY'
        })
        .returning();

      return { conflict: false as const, booking: created, paymentTransaction: ptx };
    });

    if (result.conflict) {
      return res.status(409).json({ error: 'নির্বাচিত তারিখে এই স্লট পূর্ণ রয়েছে।' });
    }
    res.status(201).json({ booking: result.booking, paymentTransaction: result.paymentTransaction });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to book advertising slot.');
  }
});

// Admin Manual Paid Ad Creation (Instant Active Organization Banner Placement)
app.post(
  '/api/admin/ad-bookings',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'advertisement_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const b = req.body || {};
      const organizationName = String(b.organizationName || b.advertiserName || '').trim();
      const safeAdminBanner = sanitizeSafeUrl(b.bannerImageUrl, true);
      const safeAdminTarget = sanitizeSafeUrl(b.targetUrl, false);
      if (!organizationName || !b.placementId || !safeAdminBanner || !safeAdminTarget || !b.startDate || !b.endDate) {
        return res.status(400).json({ error: 'প্রতিষ্ঠানের নাম, স্লট, বৈধ ব্যানার ছবি, http/https লিংক এবং তারিখ আবশ্যক।' });
      }
      const reqStart = new Date(String(b.startDate)).getTime();
      const reqEnd = new Date(String(b.endDate)).getTime();
      if (!Number.isFinite(reqStart) || !Number.isFinite(reqEnd) || reqEnd < reqStart) {
        return res.status(400).json({ error: 'সঠিক শুরুর ও শেষ তারিখ নির্বাচন করুন।' });
      }

      const [dbPlacement] = await db
        .select()
        .from(adPlacementsTable)
        .where(eq(adPlacementsTable.externalId, String(b.placementId)))
        .limit(1);
      const placement = dbPlacement || INITIAL_AD_PLACEMENTS.find(p => p.id === b.placementId);
      if (!placement) {
        return res.status(404).json({ error: 'নির্বাচিত বিজ্ঞাপন স্লট পাওয়া যায়নি।' });
      }

      const totalDays = Math.max(1, Math.ceil((reqEnd - reqStart) / (1000 * 60 * 60 * 24)) + 1);
      const customPricePaisa =
        typeof b.totalPricePaisa === 'number' && Number.isFinite(b.totalPricePaisa) && b.totalPricePaisa >= 0
          ? Math.round(b.totalPricePaisa)
          : totalDays * Number(placement.pricePerDayPaisa);
      const extId = `ADV-ADM-${Date.now().toString().slice(-6)}`;
      const txRef = String(b.transactionReference || b.txRef || `MANUAL-${Date.now().toString().slice(-5)}`).trim();
      const status = b.status === 'awaiting_payment' ? 'awaiting_payment' : 'active';

      const created = await db.transaction(async tx => {
        const [booking] = await tx
          .insert(adBookings)
          .values({
            externalId: extId,
            bookingCode: extId,
            advertiserId: req.dbUser!.uid,
            advertiserName: organizationName,
            organizationName,
            contactPhone: b.contactPhone ? String(b.contactPhone).trim() : null,
            placementId: String(b.placementId),
            placementName: placement.name,
            startDate: String(b.startDate),
            endDate: String(b.endDate),
            totalDays,
            totalPricePaisa: customPricePaisa,
            bannerImageUrl: safeAdminBanner,
            targetUrl: safeAdminTarget,
            status,
            impressions: 0,
            clicks: 0,
            paymentMethod: String(b.paymentMethod || 'bank_transfer'),
            transactionReference: txRef
          })
          .returning();

        if (customPricePaisa > 0 && status === 'active') {
          await tx.insert(financialLedger).values({
            externalId: `led_ad_${Date.now()}`,
            entryType: 'ad_booking_revenue',
            debitAccount: `Organization: ${organizationName}`,
            creditAccount: 'Platform Ad Treasury',
            amountPaisa: customPricePaisa,
            referenceId: extId,
            notes: `Admin manual paid ad placement (${placement.name})`,
            isAudited: true
          });
        }

        return booking;
      });

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'admin_manual_ad_created',
        targetTable: 'ad_bookings',
        targetId: extId,
        afterJson: { organizationName, placementId: b.placementId, status, totalPricePaisa: customPricePaisa }
      });

      res.status(201).json({ booking: created });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'ম্যানুয়াল বিজ্ঞাপন তৈরি করা যায়নি।');
    }
  }
);

app.patch(
  '/api/ad-bookings/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'advertisement_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const [existing] = await db.select().from(adBookings).where(eq(adBookings.externalId, extId)).limit(1);
      if (!existing) return res.status(404).json({ error: 'ক্যাম্পেইন পাওয়া যায়নি।' });

      const status = req.body?.status === 'approved' || req.body?.status === 'active' ? 'active' : 'rejected';

      const updated = await db.transaction(async tx => {
        if (status === 'active') {
          const [ptx] = await tx
            .select()
            .from(paymentTransactions)
            .where(eq(paymentTransactions.referenceId, extId))
            .limit(1);
          if (ptx && ptx.status !== 'verified') {
            await tx
              .update(paymentTransactions)
              .set({
                status: 'verified',
                verifiedBy: req.dbUser!.uid,
                verifiedAt: new Date().toISOString()
              })
              .where(eq(paymentTransactions.externalId, ptx.externalId));
          }
          if (existing.totalPricePaisa > 0 && existing.status !== 'active') {
            await tx.insert(financialLedger).values({
              externalId: `led_ad_mod_${Date.now()}`,
              entryType: 'ad_booking_revenue',
              debitAccount: existing.organizationName || existing.advertiserName,
              creditAccount: 'Platform Ad Treasury',
              amountPaisa: existing.totalPricePaisa,
              referenceId: extId,
              notes: `Approved paid organization ad (${existing.placementName})`,
              isAudited: true
            });
          }
        }

        const [row] = await tx
          .update(adBookings)
          .set({
            status,
            rejectionReason: status === 'rejected' ? String(req.body?.reason || 'নীতিমালা বা পেমেন্ট যাচাইয়ে অগ্রহণযোগ্য') : null
          })
          .where(eq(adBookings.externalId, extId))
          .returning();
        return row;
      });

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `ad_booking_${status}`,
        targetTable: 'ad_bookings',
        targetId: extId,
        beforeJson: { status: existing.status },
        afterJson: { status }
      });

      res.json({ booking: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate ad booking.');
    }
  }
);

app.delete(
  '/api/admin/ad-bookings/:externalId',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'advertisement_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = String(req.params.externalId || '').trim();
      const deleted = await db.delete(adBookings).where(eq(adBookings.externalId, extId)).returning();
      if (!deleted.length) return res.status(404).json({ error: 'ক্যাম্পেইন পাওয়া যায়নি।' });
      res.json({ deleted: true, externalId: extId });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'বিজ্ঞাপন ক্যাম্পেইন মুছে ফেলা যায়নি।');
    }
  }
);

app.post('/api/ad-bookings/:externalId/track', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const event = req.body?.event === 'click' ? 'click' : req.body?.event === 'impression' ? 'impression' : null;
    if (!extId || !event) {
      return res.status(400).json({ error: 'Invalid ad tracking payload.' });
    }

    const [booking] = await db
      .select({
        externalId: adBookings.externalId,
        status: adBookings.status,
        impressions: adBookings.impressions,
        clicks: adBookings.clicks
      })
      .from(adBookings)
      .where(eq(adBookings.externalId, extId))
      .limit(1);

    if (!booking || booking.status !== 'active') {
      return res.status(404).json({ error: 'Active campaign not found.' });
    }

    const [updated] = await db
      .update(adBookings)
      .set(
        event === 'click'
          ? { clicks: sql`${adBookings.clicks} + 1` }
          : { impressions: sql`${adBookings.impressions} + 1` }
      )
      .where(eq(adBookings.externalId, extId))
      .returning({
        externalId: adBookings.externalId,
        impressions: adBookings.impressions,
        clicks: adBookings.clicks
      });

    res.json({ ok: true, impressions: updated?.impressions ?? booking.impressions, clicks: updated?.clicks ?? booking.clicks });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record ad engagement.');
  }
});

app.patch(
  '/api/admin/ad-placements/:externalId',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'advertisement_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const b = req.body || {};
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof b.pricePerDayPaisa === 'number' && Number.isFinite(b.pricePerDayPaisa)) {
        updates.pricePerDayPaisa = Math.max(1000, Math.round(b.pricePerDayPaisa));
      }
      if (typeof b.maxConcurrentAds === 'number' && Number.isFinite(b.maxConcurrentAds)) {
        updates.maxConcurrentAds = Math.max(1, Math.round(b.maxConcurrentAds));
      }
      if (typeof b.isActive === 'boolean') updates.isActive = b.isActive;
      const [updated] = await db
        .update(adPlacementsTable)
        .set(updates)
        .where(eq(adPlacementsTable.externalId, extId))
        .returning();
      if (!updated) return res.status(404).json({ error: 'বিজ্ঞাপন স্লট পাওয়া যায়নি।' });

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'ad_placement_updated',
        targetTable: 'ad_placements',
        targetId: extId,
        afterJson: updates
      });

      res.json({ adPlacement: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to update ad placement.');
    }
  }
);

// Advertiser KYC Verification
app.post('/api/kyc', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.idType || !b.documentNumber || !b.documentFileUrl) {
      return res.status(400).json({ error: 'ডকুমেন্ট ধরন, নম্বর ও ছবি/ফাইল আবশ্যক।' });
    }
    const extId = `kyc_${Date.now()}`;
    const created = await db.transaction(async tx => {
      const [kycRow] = await tx
        .insert(advertiserKyc)
        .values({
          externalId: extId,
          advertiserId: req.dbUser!.uid,
          advertiserName: req.dbUser!.name,
          companyName: b.companyName ? String(b.companyName) : req.dbUser!.name,
          idType: String(b.idType),
          documentNumber: String(b.documentNumber).trim(),
          documentFileUrl: String(b.documentFileUrl).trim(),
          status: 'pending'
        })
        .returning();

      await tx
        .update(users)
        .set({ advertiserKycStatus: 'pending' })
        .where(eq(users.uid, req.dbUser!.uid));

      return kycRow;
    });
    res.status(201).json({ kyc: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit KYC document.');
  }
});

app.patch(
  '/api/kyc/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'kyc_verification_officer']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const status = req.body?.status === 'approved' ? 'approved' : 'rejected';
      const nowIso = new Date().toISOString();
      const updated = await db.transaction(async tx => {
        const [kycRow] = await tx
          .update(advertiserKyc)
          .set({
            status,
            rejectionReason: status === 'rejected' ? String(req.body?.reason || 'ডকুমেন্ট তথ্যের অমিল') : null,
            reviewedBy: req.dbUser!.uid,
            reviewedAt: nowIso
          })
          .where(eq(advertiserKyc.externalId, extId))
          .returning();

        if (!kycRow) return null;

        await tx
          .update(users)
          .set({
            advertiserKycStatus: status,
            isKycVerified: status === 'approved'
          })
          .where(eq(users.uid, kycRow.advertiserId));

        return kycRow;
      });
      if (!updated) return res.status(404).json({ error: 'KYC ডকুমেন্ট পাওয়া যায়নি।' });
      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `kyc_${status}`,
        targetTable: 'advertiser_kyc',
        targetId: extId,
        afterJson: { status, advertiserId: updated.advertiserId }
      });
      res.json({ kyc: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate KYC.');
    }
  }
);

// Vendor & Affiliate Withdrawals
app.post('/api/withdrawals', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const amountPaisa = Math.round(Number(b.amountPaisa || 0));
    if (!Number.isFinite(amountPaisa) || amountPaisa <= 0 || !b.accountDetails) {
      return res.status(400).json({ error: 'সঠিক টাকার পরিমাণ ও অ্যাকাউন্ট নম্বর দিন।' });
    }
    const settingsRows = await db
      .select()
      .from(systemSettingsTable)
      .where(eq(systemSettingsTable.configKey, 'primary_settings'))
      .limit(1);
    const minWd = Number((settingsRows[0]?.payload?.minWithdrawalPaisa as number) || INITIAL_SETTINGS.minWithdrawalPaisa);
    if (amountPaisa < minWd) {
      return res.status(400).json({ error: `সর্বনিম্ন উত্তোলনযোগ্য পরিমাণ ৳${minWd / 100}।` });
    }

    const extId = `wd_${Date.now()}`;
    const result = await db.transaction(async tx => {
      const [uRow] = await tx.select().from(users).where(eq(users.uid, req.dbUser!.uid)).limit(1);
      if (!uRow || uRow.walletBalancePaisa < amountPaisa) {
        return { error: 'অপর্যাপ্ত ওয়ালেট ব্যালেন্স।', status: 400 as const };
      }

      const [updatedUser] = await tx
        .update(users)
        .set({ walletBalancePaisa: uRow.walletBalancePaisa - amountPaisa })
        .where(eq(users.uid, req.dbUser!.uid))
        .returning();

      const [created] = await tx
        .insert(withdrawalRequests)
        .values({
          externalId: extId,
          userId: req.dbUser!.uid,
          userName: req.dbUser!.name,
          userRole: req.dbUser!.role,
          amountPaisa,
          paymentMethod: String(b.method || b.paymentMethod || 'bkash'),
          accountDetails: String(b.accountDetails).trim(),
          status: 'pending'
        })
        .returning();

      return { withdrawal: created, walletBalancePaisa: updatedUser.walletBalancePaisa };
    });

    if ('error' in result && result.error) {
      return res.status(result.status ?? 400).json({ error: result.error });
    }
    res.status(201).json(result);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to request withdrawal.');
  }
});

app.patch(
  '/api/withdrawals/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'finance_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const status = req.body?.status === 'approved' ? 'approved' : 'rejected';
      const txRef = req.body?.txRef ? String(req.body.txRef) : `PAY-${Date.now().toString().slice(-6)}`;

      const result = await db.transaction(async tx => {
        const [existing] = await tx
          .select()
          .from(withdrawalRequests)
          .where(eq(withdrawalRequests.externalId, extId))
          .limit(1);
        if (!existing) return { error: 'উত্তোলন আবেদন পাওয়া যায়নি।', status: 404 as const };
        if (existing.status !== 'pending') {
          return { error: 'এই উত্তোলন আবেদন ইতিমধ্যে প্রক্রিয়াকরণ সম্পন্ন হয়েছে।', status: 409 as const };
        }

        const [updated] = await tx
          .update(withdrawalRequests)
          .set({
            status,
            transactionReference: status === 'approved' ? txRef : null,
            rejectionReason: status === 'rejected' ? String(req.body?.reason || 'তথ্য অসম্পূর্ণ') : null,
            processedAt: new Date()
          })
          .where(eq(withdrawalRequests.externalId, extId))
          .returning();

        if (status === 'rejected') {
          await tx
            .update(users)
            .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${existing.amountPaisa}` })
            .where(eq(users.uid, existing.userId));
        } else {
          await tx.insert(financialLedger).values({
            externalId: `led_${Date.now()}_wd`,
            entryType: 'vendor_withdrawal',
            debitAccount: 'Vendor Wallet Payable',
            creditAccount: `Merchant ${existing.paymentMethod.toUpperCase()}`,
            amountPaisa: existing.amountPaisa,
            referenceId: txRef,
            notes: `Payout to ${existing.userName} (${existing.accountDetails})`,
            isAudited: true
          });
        }
        return { withdrawal: updated };
      });

      if ('error' in result && result.error) {
        return res.status(result.status ?? 400).json({ error: result.error });
      }
      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate withdrawal.');
    }
  }
);

// Business Directory Create & Update
app.post('/api/directory', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.businessName || !b.category || !b.phone || !b.description) {
      return res.status(400).json({ error: 'ব্যবসার নাম, ক্যাটাগরি, ফোন ও বিবরণ আবশ্যক।' });
    }
    const extId = `biz_${Date.now()}`;
    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));

    const [created] = await db
      .insert(businessDirectory)
      .values({
        externalId: extId,
        ownerUid: req.dbUser!.uid,
        businessName: String(b.businessName).trim(),
        category: String(b.category).trim(),
        division: String(b.division || 'Dhaka'),
        district: String(b.district || 'Dhaka'),
        address: String(b.address || `${b.district || 'Dhaka'}, Bangladesh`),
        phone: String(b.phone).trim(),
        whatsapp: String(b.whatsapp || b.phone).trim(),
        email: String(b.email || req.dbUser!.email),
        website: b.website ? sanitizeSafeUrl(b.website, false) : null,
        description: String(b.description).trim(),
        logoUrl: b.logoUrl ? sanitizeSafeUrl(b.logoUrl, true) : null,
        isVerified: isAdmin ? Boolean(b.isVerified) : false,
        isPremium: isAdmin ? Boolean(b.isPremium) : false,
        establishedYear: Number(b.establishedYear || new Date().getFullYear())
      })
      .returning();

    res.status(201).json({ business: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create business directory listing.');
  }
});

app.patch('/api/directory/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(businessDirectory).where(eq(businessDirectory.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'ব্যবসা প্রোফাইল পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.ownerUid !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই ব্যবসা প্রোফাইল সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = {};
    if (typeof b.businessName === 'string' && b.businessName.trim()) updates.businessName = b.businessName.trim();
    if (typeof b.category === 'string' && b.category.trim()) updates.category = b.category.trim();
    if (typeof b.division === 'string') updates.division = b.division;
    if (typeof b.district === 'string') updates.district = b.district;
    if (typeof b.address === 'string') updates.address = b.address;
    if (typeof b.phone === 'string') updates.phone = b.phone;
    if (typeof b.whatsapp === 'string') updates.whatsapp = b.whatsapp;
    if (typeof b.email === 'string') updates.email = b.email;
    if (b.website !== undefined) updates.website = b.website ? sanitizeSafeUrl(b.website, false) : null;
    if (typeof b.description === 'string') updates.description = b.description;
    if (b.logoUrl !== undefined) updates.logoUrl = b.logoUrl ? sanitizeSafeUrl(b.logoUrl, true) : null;
    if (typeof b.establishedYear === 'number') updates.establishedYear = b.establishedYear;
    if (typeof b.isVerified === 'boolean' && isAdmin) updates.isVerified = b.isVerified;
    if (typeof b.isPremium === 'boolean' && isAdmin) updates.isPremium = b.isPremium;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'কোনো আপডেট তথ্য পাওয়া যায়নি।' });
    }

    const [updated] = await db
      .update(businessDirectory)
      .set(updates)
      .where(eq(businessDirectory.externalId, extId))
      .returning();
    res.json({ business: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update business directory listing.');
  }
});

// Combined Search History: Anyone can append a confirmed seeker search, ONLY Master Super Admin can GET
app.get('/api/admin/search-history', requireAuth, requireRole(['master_super_admin']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(searchHistoryRecords).orderBy(desc(searchHistoryRecords.timestamp));
    res.json({ searchHistory: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load search history.');
  }
});

app.post('/api/search-history', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.seekerName || !b.seekerPhone || !b.query) {
      return res.status(400).json({ error: 'সার্চ তথ্য অসম্পূর্ণ।' });
    }
    const dateKey = new Date().toISOString().slice(0, 10);
    const existingRows = await db.select().from(searchHistoryRecords).where(eq(searchHistoryRecords.dateKey, dateKey));
    const existing = existingRows.find(r => r.seekerPhone === b.seekerPhone);

    if (existing) {
      const mergedQueries = existing.combinedQueries.includes(b.query)
        ? existing.combinedQueries
        : [...existing.combinedQueries, b.query];
      const mergedIds = Array.from(new Set([...existing.combinedResultIds, ...(b.matchedIds || [])]));
      const mergedTitles = Array.from(new Set([...existing.combinedResultTitles, ...(b.matchedTitles || [])]));

      await db
        .update(searchHistoryRecords)
        .set({
          section: b.section || existing.section,
          query: b.query,
          combinedQueries: mergedQueries,
          matchedCount: mergedIds.length,
          combinedResultIds: mergedIds,
          combinedResultTitles: mergedTitles,
          timestamp: new Date()
        })
        .where(eq(searchHistoryRecords.id, existing.id));
      return res.json({ status: 'merged' });
    }

    await db.insert(searchHistoryRecords).values({
      externalId: `sh_${Date.now()}`,
      dateKey,
      seekerName: String(b.seekerName),
      seekerPhone: String(b.seekerPhone),
      seekerDistrict: String(b.seekerDistrict || 'Dhaka'),
      section: String(b.section || 'rentals'),
      query: String(b.query),
      combinedQueries: [String(b.query)],
      matchedCount: Array.isArray(b.matchedIds) ? b.matchedIds.length : 0,
      combinedResultIds: Array.isArray(b.matchedIds) ? b.matchedIds : [],
      combinedResultTitles: Array.isArray(b.matchedTitles) ? b.matchedTitles : []
    });
    res.status(201).json({ status: 'created' });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to store search history.');
  }
});

// ---------------------------------------------------------------------------
// 9. SEO, SETTINGS & POSTGRESQL BACKUP / RESTORE (ADMIN & MASTER ADMIN)
// ---------------------------------------------------------------------------

app.get(
  '/api/admin/seo',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager', 'analyst']),
  async (_req: AuthRequest, res: Response) => {
    try {
      const rows = await db.select().from(seoConfigs);
      res.json({ seoConfigs: rows });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to fetch SEO settings.');
    }
  }
);

app.put(
  '/api/admin/seo/:pageKey',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const pageKey = req.params.pageKey;
      const b = req.body || {};
      const [updated] = await db
        .insert(seoConfigs)
        .values({
          pageKey,
          seoTitle: String(b.seoTitle || 'এখানেই (Akhanei)'),
          metaDescription: String(b.metaDescription || ''),
          focusKeyword: String(b.focusKeyword || ''),
          canonicalUrl: String(b.canonicalUrl || `${SITE_ORIGIN}/`),
          ogImage: String(b.ogImage || '/assets/aistudio/akhanei_e0b8ec04.png'),
          robotsDirective: String(b.robotsDirective || 'index, follow'),
          socialShareText: b.socialShareText || null
        })
        .onConflictDoUpdate({
          target: seoConfigs.pageKey,
          set: {
            seoTitle: String(b.seoTitle || 'এখানেই (Akhanei)'),
            metaDescription: String(b.metaDescription || ''),
            focusKeyword: String(b.focusKeyword || ''),
            canonicalUrl: String(b.canonicalUrl || `${SITE_ORIGIN}/`),
            ogImage: String(b.ogImage || '/assets/aistudio/akhanei_e0b8ec04.png'),
            robotsDirective: String(b.robotsDirective || 'index, follow'),
            socialShareText: b.socialShareText || null,
            updatedAt: new Date()
          }
        })
        .returning();
      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'seo_config_updated',
        targetTable: 'seo_configs',
        targetId: pageKey,
        afterJson: { seoTitle: updated.seoTitle, robotsDirective: updated.robotsDirective }
      });
      res.json({ seoConfig: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to update SEO configuration.');
    }
  }
);

app.patch(
  '/api/admin/cms/:sectionKey',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const sectionKey = req.params.sectionKey;
      const isEnabled = Boolean(req.body?.isEnabled);
      const [updated] = await db
        .update(homepageSectionsTable)
        .set({ isEnabled, updatedAt: new Date() })
        .where(eq(homepageSectionsTable.sectionKey, sectionKey))
        .returning();
      if (!updated) return res.status(404).json({ error: 'সেকশন পাওয়া যায়নি।' });
      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'cms_section_toggle',
        targetTable: 'homepage_sections',
        targetId: sectionKey,
        afterJson: { isEnabled }
      });
      res.json({ section: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to update homepage CMS section.');
    }
  }
);

app.put('/api/admin/settings', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const existingRows = await db.select().from(systemSettingsTable).where(eq(systemSettingsTable.configKey, 'primary_settings')).limit(1);
    const mergedPayload = { ...(existingRows[0]?.payload || INITIAL_SETTINGS), ...(req.body || {}) };
    await db
      .insert(systemSettingsTable)
      .values({ configKey: 'primary_settings', payload: mergedPayload })
      .onConflictDoUpdate({
        target: systemSettingsTable.configKey,
        set: { payload: mergedPayload, updatedAt: new Date() }
      });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'system_settings_updated',
      targetTable: 'system_settings',
      targetId: 'primary_settings',
      beforeJson: (existingRows[0]?.payload || null) as Record<string, unknown> | null,
      afterJson: mergedPayload as Record<string, unknown>
    });
    res.json({ systemSettings: mergedPayload });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save system settings.');
  }
});

app.put(
  '/api/admin/seo-telemetry',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const rawGa4 = String(req.body?.ga4MeasurementId || '').trim().toUpperCase();
      const rawGsc = String(req.body?.gscVerificationToken || '').trim();

      if (rawGa4 && !/^G-[A-Z0-9]{6,16}$/.test(rawGa4)) {
        return res.status(400).json({ error: 'সঠিক GA4 Measurement ID দিন (যেমন: G-XXXXXXXXXX)।' });
      }
      if (rawGsc && !/^[A-Za-z0-9_-]{8,120}$/.test(rawGsc)) {
        return res.status(400).json({ error: 'সঠিক Google Search Console verification token দিন।' });
      }

      const existingRows = await db
        .select()
        .from(systemSettingsTable)
        .where(eq(systemSettingsTable.configKey, 'primary_settings'))
        .limit(1);
      const currentPayload = (existingRows[0]?.payload || INITIAL_SETTINGS) as Record<string, unknown>;
      const mergedPayload = {
        ...currentPayload,
        ga4MeasurementId: rawGa4,
        gscVerificationToken: rawGsc
      };

      await db
        .insert(systemSettingsTable)
        .values({ configKey: 'primary_settings', payload: mergedPayload })
        .onConflictDoUpdate({
          target: systemSettingsTable.configKey,
          set: { payload: mergedPayload, updatedAt: new Date() }
        });
      gscTokenCache = { value: rawGsc, expiresAt: Date.now() + 30_000 };

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'seo_telemetry_settings_updated',
        targetTable: 'system_settings',
        targetId: 'primary_settings',
        afterJson: { ga4MeasurementId: rawGa4, hasGscToken: Boolean(rawGsc) }
      });

      res.json({
        ga4MeasurementId: rawGa4,
        gscVerificationToken: rawGsc,
        systemSettings: mergedPayload
      });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to save GA4 & Search Console settings.');
    }
  }
);

// Capability Requests & Master Root 16-Role RBAC Management
app.post('/api/capabilities/apply', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const role = String(req.body?.role || '').trim();
    const note = String(req.body?.note || '').trim().slice(0, 400);
    const allowedCapabilities = ['approved_vendor', 'reseller', 'advertiser', 'affiliate_marketer'];
    if (!allowedCapabilities.includes(role)) {
      return res.status(400).json({ error: 'অকার্যকর সক্ষমতা/রোল নির্বাচন করা হয়েছে।' });
    }
    const existing = await db
      .select()
      .from(userRoleAssignments)
      .where(and(eq(userRoleAssignments.uid, req.dbUser!.uid), eq(userRoleAssignments.role, role)))
      .limit(1);
    if (existing.length > 0) {
      return res.json({ assignment: existing[0] });
    }
    const [created] = await db
      .insert(userRoleAssignments)
      .values({
        externalId: `ura_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        uid: req.dbUser!.uid,
        role,
        sectionScope: 'capability',
        status: 'pending',
        requestedNote: note || `${role} পোর্টাল অনুমোদনের আবেদন`
      })
      .returning();
    res.status(201).json({ assignment: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit capability application.');
  }
});

app.patch('/api/master-root/users/:uid/roles', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const targetUid = String(req.params.uid || '').trim();
    const b = req.body || {};
    const [targetUser] = await db.select().from(users).where(eq(users.uid, targetUid)).limit(1);
    if (!targetUser) return res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি।' });

    if (targetUser.email.toLowerCase() === 'saifoddowla@gmail.com' && b.primaryRole && b.primaryRole !== 'master_super_admin') {
      return res.status(403).json({ error: 'মাস্টার সুপার অ্যাডমিনের (Site Owner) মালিকানা পরিবর্তন বা অবনমন করা যাবে না।' });
    }

    const ALL_ROLES = new Set([
      'master_super_admin',
      'super_admin',
      'admin',
      'editor',
      'content_manager',
      'analyst',
      'section_admin_tutor',
      'operations_manager',
      'finance_manager',
      'vendor_manager',
      'advertisement_manager',
      'kyc_verification_officer',
      'customer_support',
      'content_moderator',
      'approved_vendor',
      'affiliate_marketer',
      'reseller',
      'advertiser',
      'classified_seller',
      'tutor',
      'guardian',
      'teacher',
      'student',
      'customer',
      'guest_visitor'
    ]);

    const nextPrimaryRole =
      typeof b.primaryRole === 'string' && ALL_ROLES.has(b.primaryRole) ? b.primaryRole : targetUser.role;
    const rawRoles = Array.isArray(b.roles) ? b.roles.filter((r: unknown) => typeof r === 'string' && ALL_ROLES.has(r)) : targetUser.roles;
    const nextRolesSet = new Set<string>([nextPrimaryRole, ...(rawRoles as string[])]);
    if (b.revokeRole && typeof b.revokeRole === 'string' && b.revokeRole !== 'master_super_admin') {
      nextRolesSet.delete(b.revokeRole);
    }
    const nextRoles = Array.from(nextRolesSet);

    const nextVendorStatus = nextRoles.includes('approved_vendor')
      ? 'approved'
      : b.revokeRole === 'approved_vendor'
      ? 'rejected'
      : targetUser.vendorStatus;

    const updatedUser = await db.transaction(async tx => {
      const [u] = await tx
        .update(users)
        .set({
          role: nextPrimaryRole,
          roles: nextRoles,
          vendorStatus: nextVendorStatus
        })
        .where(eq(users.uid, targetUid))
        .returning();

      if (b.assignmentId) {
        await tx
          .update(userRoleAssignments)
          .set({
            status: b.assignmentStatus === 'revoked' ? 'revoked' : 'approved',
            grantedBy: req.dbUser!.uid,
            note: b.note ? String(b.note) : null,
            updatedAt: new Date()
          })
          .where(eq(userRoleAssignments.externalId, String(b.assignmentId)));
      } else {
        await tx.insert(userRoleAssignments).values({
          externalId: `ura_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          uid: targetUid,
          role: b.revokeRole ? String(b.revokeRole) : nextPrimaryRole,
          sectionScope: String(b.sectionScope || 'global'),
          status: b.revokeRole ? 'revoked' : 'approved',
          grantedBy: req.dbUser!.uid,
          note: b.note ? String(b.note) : 'Master Super Admin direct assignment'
        });
      }

      return u;
    });

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: b.revokeRole ? 'rbac_role_revoked' : 'rbac_role_updated',
      targetTable: 'users',
      targetId: targetUid,
      beforeJson: { role: targetUser.role, roles: targetUser.roles },
      afterJson: { role: updatedUser.role, roles: updatedUser.roles }
    });

    res.json({ user: updatedUser });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update user RBAC roles.');
  }
});

app.get('/api/master-root/audit-logs', requireAuth, requireMasterRoot, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(300);
    res.json({ auditLogs: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch audit logs.');
  }
});

app.patch(
  '/api/admin/users/:uid/status',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin']),
  async (req: AuthRequest, res: Response) => {
    try {
      const targetUid = String(req.params.uid || '').trim();
      const [targetUser] = await db.select().from(users).where(eq(users.uid, targetUid)).limit(1);
      if (!targetUser) return res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি।' });

      if (
        targetUser.role === 'master_super_admin' ||
        targetUser.email.toLowerCase() === 'saifoddowla@gmail.com'
      ) {
        return res.status(403).json({
          error: 'মাস্টার সুপার অ্যাডমিন অ্যাকাউন্ট স্থগিত বা নিষ্ক্রিয় করা যাবে না।'
        });
      }

      const requestedStatus = String(req.body?.accountStatus || targetUser.accountStatus || 'active').trim();
      if (!['active', 'suspended', 'deactivated'].includes(requestedStatus)) {
        return res.status(400).json({ error: 'অকার্যকর অ্যাকাউন্ট স্ট্যাটাস।' });
      }
      const nextNotes =
        req.body?.adminNotes !== undefined
          ? String(req.body.adminNotes).trim().slice(0, 500) || null
          : targetUser.adminNotes;

      const [updated] = await db
        .update(users)
        .set({
          accountStatus: requestedStatus,
          adminNotes: nextNotes
        })
        .where(eq(users.uid, targetUid))
        .returning();

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `user_account_status_${requestedStatus}`,
        targetTable: 'users',
        targetId: targetUid,
        beforeJson: { accountStatus: targetUser.accountStatus },
        afterJson: { accountStatus: updated.accountStatus, adminNotes: updated.adminNotes }
      });

      res.json({ user: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to update user account status.');
    }
  }
);

app.get('/api/master-root/system-status', requireAuth, requireMasterRoot, async (_req: AuthRequest, res: Response) => {
  try {
    res.json({ gatewayStatus: getGatewayStatus() });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch system gateway status.');
  }
});

// ---------------------------------------------------------------------------
// 9B. PHASE 4 GROUP 1 — DEALS & SHOPPING DISCOVERY API
// ---------------------------------------------------------------------------

function sanitizePortalLink(raw?: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function computeVerifiedDiscountPercent(originalPricePaisa: number, currentPricePaisa: number): number {
  if (!Number.isFinite(originalPricePaisa) || !Number.isFinite(currentPricePaisa)) return 0;
  if (originalPricePaisa <= 0 || currentPricePaisa >= originalPricePaisa) return 0;
  return Math.round(((originalPricePaisa - currentPricePaisa) / originalPricePaisa) * 100);
}

function isDealPastExpiry(expiresAt: string | null | undefined, nowMs = Date.now()): boolean {
  if (!expiresAt) return false;
  const parsed = Date.parse(expiresAt);
  return Number.isFinite(parsed) && parsed <= nowMs;
}

async function syncExpiredPortalDeals(): Promise<void> {
  const rows = await db
    .select({
      id: portalDeals.id,
      expiresAt: portalDeals.expiresAt,
      availabilityStatus: portalDeals.availabilityStatus
    })
    .from(portalDeals);

  const nowMs = Date.now();
  const expiredIds = rows
    .filter(r => r.availabilityStatus !== 'expired' && isDealPastExpiry(r.expiresAt, nowMs))
    .map(r => r.id);

  for (const id of expiredIds) {
    await db
      .update(portalDeals)
      .set({ availabilityStatus: 'expired', updatedAt: new Date() })
      .where(eq(portalDeals.id, id));
  }
}

function serializePortalDeal(row: typeof portalDeals.$inferSelect) {
  const pastDue = isDealPastExpiry(row.expiresAt);
  const isExpired = pastDue || row.availabilityStatus === 'expired';
  const effectiveStatus = isExpired ? 'expired' : row.availabilityStatus;
  const verifiedDiscount = computeVerifiedDiscountPercent(Number(row.originalPricePaisa), Number(row.currentPricePaisa));
  return {
    id: row.externalId,
    slug: row.slug,
    titleBn: row.titleBn,
    titleEn: row.titleEn,
    descriptionBn: row.descriptionBn,
    descriptionEn: row.descriptionEn,
    imageUrl: row.imageUrl,
    category: row.category,
    originalPricePaisa: Number(row.originalPricePaisa),
    currentPricePaisa: Number(row.currentPricePaisa),
    discountPercent: verifiedDiscount,
    couponCode: row.couponCode || null,
    merchantId: row.merchantId,
    merchantName: row.merchantName,
    officialUrl: row.officialUrl,
    affiliateUrl: row.affiliateUrl || null,
    isAffiliate: Boolean(row.isAffiliate),
    isSponsored: Boolean(row.isSponsored),
    isFeatured: Boolean(row.isFeatured),
    isTrending: Boolean(row.isTrending),
    availabilityStatus: effectiveStatus,
    isExpired,
    lastVerifiedAt: row.lastVerifiedAt,
    expiresAt: row.expiresAt || null,
    compareSpecs: row.compareSpecs || {},
    marketplaceProductId: row.marketplaceProductId || null,
    isPublished: Boolean(row.isPublished),
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString()
  };
}

function serializeDealMerchant(row: typeof portalDealMerchants.$inferSelect, activeCountMap: Map<string, number>) {
  return {
    id: row.externalId,
    slug: row.slug,
    nameBn: row.nameBn,
    nameEn: row.nameEn,
    logoUrl: row.logoUrl,
    websiteUrl: row.websiteUrl,
    descriptionBn: row.descriptionBn,
    descriptionEn: row.descriptionEn,
    isVerified: Boolean(row.isVerified),
    isAffiliatePartner: Boolean(row.isAffiliatePartner),
    disclosureNoteBn: row.disclosureNoteBn,
    disclosureNoteEn: row.disclosureNoteEn,
    activeDealsCount: activeCountMap.get(row.externalId) || 0
  };
}

app.get('/api/portal/deals', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    await syncExpiredPortalDeals();

    const [dealRows, merchantRows] = await Promise.all([
      db.select().from(portalDeals).where(eq(portalDeals.isPublished, true)).orderBy(portalDeals.sortOrder, desc(portalDeals.createdAt)),
      db.select().from(portalDealMerchants).orderBy(portalDealMerchants.id)
    ]);

    const allDeals = dealRows.map(serializePortalDeal);
    const activeCountMap = new Map<string, number>();
    const categorySet = new Set<string>();
    for (const d of allDeals) {
      categorySet.add(d.category);
      if (!d.isExpired) {
        activeCountMap.set(d.merchantId, (activeCountMap.get(d.merchantId) || 0) + 1);
      }
    }

    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
    const tab = typeof req.query.tab === 'string' ? req.query.tab.trim().toLowerCase() : 'all';
    const merchant = typeof req.query.merchant === 'string' ? req.query.merchant.trim() : 'all';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';
    const page = Math.max(1, Number(req.query.page || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24) || 24));

    const matchedMerchantObj =
      merchant && merchant !== 'all'
        ? merchantRows.find(m => m.externalId === merchant || m.slug === merchant)
        : undefined;

    let filtered = allDeals.filter(d => {
      if (category && category !== 'all' && d.category !== category) return false;
      if (merchant && merchant !== 'all') {
        const targetId = matchedMerchantObj ? matchedMerchantObj.externalId : merchant;
        if (d.merchantId !== targetId) return false;
      }
      if (tab === 'featured' && (!d.isFeatured || d.isExpired)) return false;
      if (tab === 'trending' && (!d.isTrending || d.isExpired)) return false;
      if (tab === 'discounted' && (d.discountPercent <= 0 || d.isExpired)) return false;
      if (tab === 'sponsored' && (!d.isSponsored || d.isExpired)) return false;
      if (tab === 'affiliate' && (!d.isAffiliate || d.isExpired)) return false;
      if (tab === 'expired' && !d.isExpired) return false;
      if (tab === 'coupons' && (!d.couponCode || d.isExpired)) return false;
      if (q) {
        const haystack = [
          d.titleBn,
          d.titleEn,
          d.descriptionBn,
          d.descriptionEn,
          d.merchantName,
          d.category,
          d.couponCode || ''
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'discount_desc') {
      filtered = [...filtered].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || b.discountPercent - a.discountPercent);
    } else if (sort === 'price_asc') {
      filtered = [...filtered].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || a.currentPricePaisa - b.currentPricePaisa);
    } else if (sort === 'price_desc') {
      filtered = [...filtered].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || b.currentPricePaisa - a.currentPricePaisa);
    } else if (sort === 'newest') {
      filtered = [...filtered].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || Date.parse(b.lastVerifiedAt) - Date.parse(a.lastVerifiedAt));
    } else {
      filtered = [...filtered].sort(
        (a, b) =>
          Number(a.isExpired) - Number(b.isExpired) ||
          Number(b.isFeatured) - Number(a.isFeatured) ||
          Number(b.isTrending) - Number(a.isTrending) ||
          b.discountPercent - a.discountPercent
      );
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const pagedDeals = filtered.slice((safePage - 1) * limit, safePage * limit);

    res.json({
      deals: pagedDeals,
      allActiveCount: allDeals.filter(d => !d.isExpired).length,
      stats: {
        totalActive: allDeals.filter(d => !d.isExpired).length,
        totalExpired: allDeals.filter(d => d.isExpired).length,
        featuredCount: allDeals.filter(d => d.isFeatured && !d.isExpired).length,
        trendingCount: allDeals.filter(d => d.isTrending && !d.isExpired).length,
        withCouponCount: allDeals.filter(d => Boolean(d.couponCode) && !d.isExpired).length
      },
      merchants: merchantRows.map(m => serializeDealMerchant(m, activeCountMap)),
      categories: Array.from(categorySet),
      total,
      page: safePage,
      totalPages
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch verified deals.');
  }
});

app.get('/api/portal/deals/:slug', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    await syncExpiredPortalDeals();

    const slug = decodeURIComponent(String(req.params.slug || '')).trim();
    const [row] = await db
      .select()
      .from(portalDeals)
      .where(and(eq(portalDeals.isPublished, true), or(eq(portalDeals.slug, slug), eq(portalDeals.externalId, slug))))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: 'ডিলটি পাওয়া যায়নি। / Deal not found.' });
    }

    const [allRows, merchantRows] = await Promise.all([
      db.select().from(portalDeals).where(eq(portalDeals.isPublished, true)).orderBy(portalDeals.sortOrder),
      db.select().from(portalDealMerchants)
    ]);

    const activeCountMap = new Map<string, number>();
    const serializedAll = allRows.map(serializePortalDeal);
    for (const d of serializedAll) {
      if (!d.isExpired) {
        activeCountMap.set(d.merchantId, (activeCountMap.get(d.merchantId) || 0) + 1);
      }
    }

    const deal = serializePortalDeal(row);
    const merchantRow = merchantRows.find(m => m.externalId === row.merchantId);
    const merchant = merchantRow ? serializeDealMerchant(merchantRow, activeCountMap) : null;
    const relatedDeals = serializedAll
      .filter(d => d.id !== deal.id && !d.isExpired && (d.category === deal.category || d.merchantId === deal.merchantId))
      .slice(0, 4);

    res.json({
      deal,
      merchant,
      relatedDeals,
      merchants: merchantRows.map(m => serializeDealMerchant(m, activeCountMap))
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch deal details.');
  }
});

// Phase 5 Role-Protected Deals Administration Endpoints
const DEAL_ADMIN_READ_ROLES = [
  'master_super_admin',
  'super_admin',
  'admin',
  'editor',
  'content_manager',
  'content_moderator',
  'vendor_manager',
  'advertisement_manager',
  'analyst'
];
const DEAL_ADMIN_ROLES = [
  'master_super_admin',
  'super_admin',
  'admin',
  'editor',
  'content_manager',
  'content_moderator',
  'vendor_manager'
];

app.get('/api/admin/portal/deals', requireAuth, requireRole(DEAL_ADMIN_READ_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    await syncExpiredPortalDeals();
    const [dealRows, merchantRows] = await Promise.all([
      db.select().from(portalDeals).orderBy(portalDeals.sortOrder, desc(portalDeals.createdAt)),
      db.select().from(portalDealMerchants)
    ]);
    const activeCountMap = new Map<string, number>();
    const dealsList = dealRows.map(serializePortalDeal);
    for (const d of dealsList) {
      if (!d.isExpired) activeCountMap.set(d.merchantId, (activeCountMap.get(d.merchantId) || 0) + 1);
    }
    res.json({
      deals: dealsList,
      merchants: merchantRows.map(m => serializeDealMerchant(m, activeCountMap))
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load deals for moderation.');
  }
});

app.post('/api/admin/portal/deals', requireAuth, requireRole(DEAL_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const titleBn = String(b.titleBn || '').trim();
    const titleEn = String(b.titleEn || '').trim();
    const category = String(b.category || '').trim();
    const originalPricePaisa = Number(b.originalPricePaisa);
    const currentPricePaisa = Number(b.currentPricePaisa);
    const officialUrl = sanitizePortalLink(b.officialUrl);
    const affiliateUrl = sanitizePortalLink(b.affiliateUrl);
    const imageUrl = sanitizePortalLink(b.imageUrl) || '/assets/images/new_smart_gadgets_1794510851912.jpg';

    if (!titleBn || !titleEn || !category || !officialUrl) {
      return res.status(400).json({ error: 'ডিলের বাংলা/ইংরেজি শিরোনাম, ক্যাটাগরি এবং বৈধ অফিসিয়াল URL আবশ্যক।' });
    }
    if (!Number.isFinite(originalPricePaisa) || originalPricePaisa <= 0 || !Number.isFinite(currentPricePaisa) || currentPricePaisa < 0 || currentPricePaisa > originalPricePaisa) {
      return res.status(400).json({ error: 'সঠিক মূল মূল্য এবং বর্তমান মূল্য প্রদান করুন।' });
    }

    const extId = `deal_${Date.now().toString(36)}`;
    const slug = String(b.slug || createSlug(titleEn, extId.slice(-4))).trim().toLowerCase();
    const discountPercent = computeVerifiedDiscountPercent(originalPricePaisa, currentPricePaisa);
    const expiresAt = typeof b.expiresAt === 'string' && b.expiresAt.trim() ? b.expiresAt.trim() : null;
    const isExpired = isDealPastExpiry(expiresAt);

    const [created] = await db
      .insert(portalDeals)
      .values({
        externalId: extId,
        slug,
        titleBn,
        titleEn,
        descriptionBn: String(b.descriptionBn || titleBn).trim(),
        descriptionEn: String(b.descriptionEn || titleEn).trim(),
        imageUrl,
        category,
        originalPricePaisa: Math.round(originalPricePaisa),
        currentPricePaisa: Math.round(currentPricePaisa),
        discountPercent,
        couponCode: typeof b.couponCode === 'string' && b.couponCode.trim() ? b.couponCode.trim().toUpperCase() : null,
        merchantId: String(b.merchantId || 'merch_akhanei_official'),
        merchantName: String(b.merchantName || 'এখানেই অফিসিয়াল স্টোর'),
        officialUrl,
        affiliateUrl,
        isAffiliate: Boolean(b.isAffiliate && affiliateUrl),
        isSponsored: Boolean(b.isSponsored),
        isFeatured: Boolean(b.isFeatured),
        isTrending: Boolean(b.isTrending),
        availabilityStatus: isExpired ? 'expired' : String(b.availabilityStatus || 'in_stock'),
        lastVerifiedAt: new Date().toISOString(),
        expiresAt,
        compareSpecs: typeof b.compareSpecs === 'object' && b.compareSpecs !== null ? b.compareSpecs : {},
        marketplaceProductId: typeof b.marketplaceProductId === 'string' ? b.marketplaceProductId : null,
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder || 50)
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_deal_created',
      targetTable: 'portal_deals',
      targetId: created.externalId,
      afterJson: { slug: created.slug, discountPercent }
    });

    res.status(201).json({ deal: serializePortalDeal(created) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create portal deal.');
  }
});

app.patch('/api/admin/portal/deals/:externalId', requireAuth, requireRole(DEAL_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [existing] = await db.select().from(portalDeals).where(eq(portalDeals.externalId, extId)).limit(1);
    if (!existing) return res.status(404).json({ error: 'ডিলটি পাওয়া যায়নি।' });

    const b = req.body || {};
    const orig = b.originalPricePaisa !== undefined ? Number(b.originalPricePaisa) : Number(existing.originalPricePaisa);
    const cur = b.currentPricePaisa !== undefined ? Number(b.currentPricePaisa) : Number(existing.currentPricePaisa);
    if (!Number.isFinite(orig) || orig <= 0 || !Number.isFinite(cur) || cur < 0 || cur > orig) {
      return res.status(400).json({ error: 'অবৈধ মূল্য সীমা।' });
    }

    const nextOfficialUrl = b.officialUrl !== undefined ? sanitizePortalLink(b.officialUrl) : existing.officialUrl;
    if (!nextOfficialUrl) return res.status(400).json({ error: 'বৈধ অফিসিয়াল URL দিন।' });

    const nextAffiliateUrl = b.affiliateUrl !== undefined ? sanitizePortalLink(b.affiliateUrl) : existing.affiliateUrl;
    const nextExpiresAt = b.expiresAt !== undefined ? (b.expiresAt ? String(b.expiresAt) : null) : existing.expiresAt;
    const expiredNow = isDealPastExpiry(nextExpiresAt);

    const [updated] = await db
      .update(portalDeals)
      .set({
        titleBn: b.titleBn !== undefined ? String(b.titleBn).trim() : existing.titleBn,
        titleEn: b.titleEn !== undefined ? String(b.titleEn).trim() : existing.titleEn,
        descriptionBn: b.descriptionBn !== undefined ? String(b.descriptionBn).trim() : existing.descriptionBn,
        descriptionEn: b.descriptionEn !== undefined ? String(b.descriptionEn).trim() : existing.descriptionEn,
        category: b.category !== undefined ? String(b.category).trim() : existing.category,
        originalPricePaisa: Math.round(orig),
        currentPricePaisa: Math.round(cur),
        discountPercent: computeVerifiedDiscountPercent(orig, cur),
        couponCode: b.couponCode !== undefined ? (b.couponCode ? String(b.couponCode).trim().toUpperCase() : null) : existing.couponCode,
        officialUrl: nextOfficialUrl,
        affiliateUrl: nextAffiliateUrl,
        isAffiliate: b.isAffiliate !== undefined ? Boolean(b.isAffiliate && nextAffiliateUrl) : existing.isAffiliate,
        isSponsored: b.isSponsored !== undefined ? Boolean(b.isSponsored) : existing.isSponsored,
        isFeatured: b.isFeatured !== undefined ? Boolean(b.isFeatured) : existing.isFeatured,
        isTrending: b.isTrending !== undefined ? Boolean(b.isTrending) : existing.isTrending,
        availabilityStatus: expiredNow ? 'expired' : b.availabilityStatus !== undefined ? String(b.availabilityStatus) : existing.availabilityStatus,
        expiresAt: nextExpiresAt,
        lastVerifiedAt: new Date().toISOString(),
        isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : existing.isPublished,
        updatedAt: new Date()
      })
      .where(eq(portalDeals.externalId, extId))
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_deal_updated',
      targetTable: 'portal_deals',
      targetId: extId,
      afterJson: { discountPercent: updated.discountPercent, availabilityStatus: updated.availabilityStatus }
    });

    res.json({ deal: serializePortalDeal(updated) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update portal deal.');
  }
});

app.delete('/api/admin/portal/deals/:externalId', requireAuth, requireRole(DEAL_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [deleted] = await db.delete(portalDeals).where(eq(portalDeals.externalId, extId)).returning();
    if (!deleted) return res.status(404).json({ error: 'ডিলটি পাওয়া যায়নি।' });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_deal_deleted',
      targetTable: 'portal_deals',
      targetId: extId
    });
    res.json({ deleted: true, id: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete portal deal.');
  }
});

// ---------------------------------------------------------------------------
// 9C. PHASE 4 GROUP 2 — AI TOOLS DIRECTORY API
// ---------------------------------------------------------------------------

function serializePortalAiTool(row: typeof portalAiTools.$inferSelect) {
  return {
    id: row.externalId,
    slug: row.slug,
    nameBn: row.nameBn,
    nameEn: row.nameEn,
    taglineBn: row.taglineBn,
    taglineEn: row.taglineEn,
    descriptionBn: row.descriptionBn,
    descriptionEn: row.descriptionEn,
    category: row.category,
    pricingModel: row.pricingModel,
    pricingNoteBn: row.pricingNoteBn,
    pricingNoteEn: row.pricingNoteEn,
    logoUrl: row.logoUrl,
    officialUrl: row.officialUrl,
    affiliateUrl: row.affiliateUrl || null,
    isAffiliate: Boolean(row.isAffiliate),
    isSponsored: Boolean(row.isSponsored),
    isFeatured: Boolean(row.isFeatured),
    banglaSupport: row.banglaSupport,
    platforms: Array.isArray(row.platforms) ? row.platforms : [],
    keyFeaturesBn: Array.isArray(row.keyFeaturesBn) ? row.keyFeaturesBn : [],
    keyFeaturesEn: Array.isArray(row.keyFeaturesEn) ? row.keyFeaturesEn : [],
    useCasesBn: Array.isArray(row.useCasesBn) ? row.useCasesBn : [],
    useCasesEn: Array.isArray(row.useCasesEn) ? row.useCasesEn : [],
    prosBn: Array.isArray(row.prosBn) ? row.prosBn : [],
    prosEn: Array.isArray(row.prosEn) ? row.prosEn : [],
    limitationsBn: Array.isArray(row.limitationsBn) ? row.limitationsBn : [],
    limitationsEn: Array.isArray(row.limitationsEn) ? row.limitationsEn : [],
    lastVerifiedAt: row.lastVerifiedAt,
    isPublished: Boolean(row.isPublished),
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString()
  };
}

app.get('/api/portal/ai-tools', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(portalAiTools)
      .where(eq(portalAiTools.isPublished, true))
      .orderBy(portalAiTools.sortOrder, desc(portalAiTools.createdAt));

    const allTools = rows.map(serializePortalAiTool);
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
    const pricing = typeof req.query.pricing === 'string' ? req.query.pricing.trim().toLowerCase() : 'all';
    const bangla = typeof req.query.bangla === 'string' ? req.query.bangla.trim().toLowerCase() : 'all';
    const featuredOnly = req.query.featured === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';
    const page = Math.max(1, Number(req.query.page || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24) || 24));

    let filtered = allTools.filter(t => {
      if (category !== 'all' && t.category !== category) return false;
      if (pricing !== 'all' && t.pricingModel !== pricing) return false;
      if (bangla !== 'all' && t.banglaSupport !== bangla) return false;
      if (featuredOnly && !t.isFeatured) return false;
      if (q) {
        const hay = [
          t.nameBn,
          t.nameEn,
          t.taglineBn,
          t.taglineEn,
          t.descriptionBn,
          t.descriptionEn,
          t.category,
          ...t.useCasesBn,
          ...t.useCasesEn,
          ...t.platforms
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'name_asc') {
      filtered = [...filtered].sort((a, b) => a.nameEn.localeCompare(b.nameEn));
    } else if (sort === 'newest') {
      filtered = [...filtered].sort((a, b) => Date.parse(b.lastVerifiedAt) - Date.parse(a.lastVerifiedAt));
    } else {
      filtered = [...filtered].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const paged = filtered.slice((safePage - 1) * limit, safePage * limit);

    res.json({
      tools: paged,
      stats: {
        totalTools: allTools.length,
        freeOrOpenCount: allTools.filter(t => t.pricingModel === 'free' || t.pricingModel === 'open_source').length,
        freemiumCount: allTools.filter(t => t.pricingModel === 'freemium').length,
        fullBanglaCount: allTools.filter(t => t.banglaSupport === 'full').length,
        featuredCount: allTools.filter(t => t.isFeatured).length
      },
      categories: Array.from(new Set(allTools.map(t => t.category))),
      total,
      page: safePage,
      totalPages
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch AI tools directory.');
  }
});

app.get('/api/portal/ai-tools/:slug', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const slug = decodeURIComponent(String(req.params.slug || '')).trim();
    const [row] = await db
      .select()
      .from(portalAiTools)
      .where(and(eq(portalAiTools.isPublished, true), or(eq(portalAiTools.slug, slug), eq(portalAiTools.externalId, slug))))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: 'এআই টুলটি পাওয়া যায়নি। / AI tool not found.' });
    }

    const allRows = await db
      .select()
      .from(portalAiTools)
      .where(eq(portalAiTools.isPublished, true))
      .orderBy(portalAiTools.sortOrder);

    const tool = serializePortalAiTool(row);
    const others = allRows.map(serializePortalAiTool).filter(t => t.id !== tool.id);
    const sameCategory = others.filter(t => t.category === tool.category);
    const fallbackFeatured = others.filter(t => t.category !== tool.category);
    const relatedTools = [...sameCategory, ...fallbackFeatured].slice(0, 4);

    res.json({ tool, relatedTools });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch AI tool details.');
  }
});

const AI_ADMIN_READ_ROLES = [
  'master_super_admin',
  'super_admin',
  'admin',
  'editor',
  'content_manager',
  'content_moderator',
  'analyst'
];
const AI_ADMIN_ROLES = [
  'master_super_admin',
  'super_admin',
  'admin',
  'editor',
  'content_manager',
  'content_moderator'
];

app.get('/api/admin/portal/ai-tools', requireAuth, requireRole(AI_ADMIN_READ_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(portalAiTools).orderBy(portalAiTools.sortOrder, desc(portalAiTools.createdAt));
    res.json({ tools: rows.map(serializePortalAiTool) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load AI tools for moderation.');
  }
});

app.post('/api/admin/portal/ai-tools', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const nameBn = String(b.nameBn || '').trim();
    const nameEn = String(b.nameEn || '').trim();
    const category = String(b.category || '').trim();
    const officialUrl = sanitizePortalLink(b.officialUrl);
    const affiliateUrl = sanitizePortalLink(b.affiliateUrl);
    const logoUrl = sanitizePortalLink(b.logoUrl) || '/assets/images/ai_coding_automation_pack_1794989791559.jpg';

    if (!nameBn || !nameEn || !category || !officialUrl) {
      return res.status(400).json({ error: 'এআই টুলের নাম, ক্যাটাগরি ও বৈধ অফিসিয়াল URL আবশ্যক।' });
    }

    const extId = `ai_${Date.now().toString(36)}`;
    const slug = String(b.slug || createSlug(nameEn, extId.slice(-4))).trim().toLowerCase();

    const [created] = await db
      .insert(portalAiTools)
      .values({
        externalId: extId,
        slug,
        nameBn,
        nameEn,
        taglineBn: String(b.taglineBn || nameBn).trim(),
        taglineEn: String(b.taglineEn || nameEn).trim(),
        descriptionBn: String(b.descriptionBn || nameBn).trim(),
        descriptionEn: String(b.descriptionEn || nameEn).trim(),
        category,
        pricingModel: String(b.pricingModel || 'freemium'),
        pricingNoteBn: String(b.pricingNoteBn || '').trim(),
        pricingNoteEn: String(b.pricingNoteEn || '').trim(),
        logoUrl,
        officialUrl,
        affiliateUrl,
        isAffiliate: Boolean(b.isAffiliate && affiliateUrl),
        isSponsored: Boolean(b.isSponsored),
        isFeatured: Boolean(b.isFeatured),
        banglaSupport: String(b.banglaSupport || 'partial'),
        platforms: Array.isArray(b.platforms) ? b.platforms.map(String) : ['Web'],
        keyFeaturesBn: Array.isArray(b.keyFeaturesBn) ? b.keyFeaturesBn.map(String) : [],
        keyFeaturesEn: Array.isArray(b.keyFeaturesEn) ? b.keyFeaturesEn.map(String) : [],
        useCasesBn: Array.isArray(b.useCasesBn) ? b.useCasesBn.map(String) : [],
        useCasesEn: Array.isArray(b.useCasesEn) ? b.useCasesEn.map(String) : [],
        prosBn: Array.isArray(b.prosBn) ? b.prosBn.map(String) : [],
        prosEn: Array.isArray(b.prosEn) ? b.prosEn.map(String) : [],
        limitationsBn: Array.isArray(b.limitationsBn) ? b.limitationsBn.map(String) : [],
        limitationsEn: Array.isArray(b.limitationsEn) ? b.limitationsEn.map(String) : [],
        lastVerifiedAt: new Date().toISOString(),
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder || 50)
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_ai_tool_created',
      targetTable: 'portal_ai_tools',
      targetId: created.externalId,
      afterJson: { slug: created.slug }
    });

    res.status(201).json({ tool: serializePortalAiTool(created) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create AI tool entry.');
  }
});

app.patch('/api/admin/portal/ai-tools/:externalId', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [existing] = await db.select().from(portalAiTools).where(eq(portalAiTools.externalId, extId)).limit(1);
    if (!existing) return res.status(404).json({ error: 'এআই টুলটি পাওয়া যায়নি।' });

    const b = req.body || {};
    const nextOfficialUrl = b.officialUrl !== undefined ? sanitizePortalLink(b.officialUrl) : existing.officialUrl;
    if (!nextOfficialUrl) return res.status(400).json({ error: 'বৈধ অফিসিয়াল URL দিন।' });
    const nextAffiliateUrl = b.affiliateUrl !== undefined ? sanitizePortalLink(b.affiliateUrl) : existing.affiliateUrl;

    const [updated] = await db
      .update(portalAiTools)
      .set({
        nameBn: b.nameBn !== undefined ? String(b.nameBn).trim() : existing.nameBn,
        nameEn: b.nameEn !== undefined ? String(b.nameEn).trim() : existing.nameEn,
        taglineBn: b.taglineBn !== undefined ? String(b.taglineBn).trim() : existing.taglineBn,
        taglineEn: b.taglineEn !== undefined ? String(b.taglineEn).trim() : existing.taglineEn,
        descriptionBn: b.descriptionBn !== undefined ? String(b.descriptionBn).trim() : existing.descriptionBn,
        descriptionEn: b.descriptionEn !== undefined ? String(b.descriptionEn).trim() : existing.descriptionEn,
        category: b.category !== undefined ? String(b.category).trim() : existing.category,
        pricingModel: b.pricingModel !== undefined ? String(b.pricingModel).trim() : existing.pricingModel,
        pricingNoteBn: b.pricingNoteBn !== undefined ? String(b.pricingNoteBn).trim() : existing.pricingNoteBn,
        pricingNoteEn: b.pricingNoteEn !== undefined ? String(b.pricingNoteEn).trim() : existing.pricingNoteEn,
        officialUrl: nextOfficialUrl,
        affiliateUrl: nextAffiliateUrl,
        isAffiliate: b.isAffiliate !== undefined ? Boolean(b.isAffiliate && nextAffiliateUrl) : existing.isAffiliate,
        isSponsored: b.isSponsored !== undefined ? Boolean(b.isSponsored) : existing.isSponsored,
        isFeatured: b.isFeatured !== undefined ? Boolean(b.isFeatured) : existing.isFeatured,
        banglaSupport: b.banglaSupport !== undefined ? String(b.banglaSupport) : existing.banglaSupport,
        lastVerifiedAt: new Date().toISOString(),
        isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : existing.isPublished,
        updatedAt: new Date()
      })
      .where(eq(portalAiTools.externalId, extId))
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_ai_tool_updated',
      targetTable: 'portal_ai_tools',
      targetId: extId
    });

    res.json({ tool: serializePortalAiTool(updated) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update AI tool entry.');
  }
});

app.delete('/api/admin/portal/ai-tools/:externalId', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [deleted] = await db.delete(portalAiTools).where(eq(portalAiTools.externalId, extId)).returning();
    if (!deleted) return res.status(404).json({ error: 'এআই টুলটি পাওয়া যায়নি।' });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_ai_tool_deleted',
      targetTable: 'portal_ai_tools',
      targetId: extId
    });
    res.json({ deleted: true, id: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete AI tool entry.');
  }
});

// ---------------------------------------------------------------------------
// 9D. PHASE 4 GROUP 3 — BANGLADESH DIGITAL SERVICES DIRECTORY API
// ---------------------------------------------------------------------------

function serializePortalBdService(row: typeof portalBdServices.$inferSelect) {
  return {
    id: row.externalId,
    slug: row.slug,
    titleBn: row.titleBn,
    titleEn: row.titleEn,
    summaryBn: row.summaryBn,
    summaryEn: row.summaryEn,
    descriptionBn: row.descriptionBn,
    descriptionEn: row.descriptionEn,
    category: row.category,
    authorityNameBn: row.authorityNameBn,
    authorityNameEn: row.authorityNameEn,
    officialPortalUrl: row.officialPortalUrl,
    officialPortalDomain: row.officialPortalDomain,
    imageUrl: row.imageUrl,
    isFeatured: Boolean(row.isFeatured),
    feeSummaryBn: row.feeSummaryBn,
    feeSummaryEn: row.feeSummaryEn,
    processingTimeBn: row.processingTimeBn,
    processingTimeEn: row.processingTimeEn,
    helpline: row.helpline,
    requiredDocsBn: Array.isArray(row.requiredDocsBn) ? row.requiredDocsBn : [],
    requiredDocsEn: Array.isArray(row.requiredDocsEn) ? row.requiredDocsEn : [],
    stepsBn: Array.isArray(row.stepsBn) ? row.stepsBn : [],
    stepsEn: Array.isArray(row.stepsEn) ? row.stepsEn : [],
    tipsBn: Array.isArray(row.tipsBn) ? row.tipsBn : [],
    tipsEn: Array.isArray(row.tipsEn) ? row.tipsEn : [],
    faqsBn: Array.isArray(row.faqsBn) ? row.faqsBn : [],
    faqsEn: Array.isArray(row.faqsEn) ? row.faqsEn : [],
    lastVerifiedAt: row.lastVerifiedAt,
    isPublished: Boolean(row.isPublished),
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString()
  };
}

app.get('/api/portal/bd-services', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(portalBdServices)
      .where(eq(portalBdServices.isPublished, true))
      .orderBy(portalBdServices.sortOrder, desc(portalBdServices.createdAt));

    const allServices = rows.map(serializePortalBdService);
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
    const featuredOnly = req.query.featured === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';
    const page = Math.max(1, Number(req.query.page || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24) || 24));

    let filtered = allServices.filter(s => {
      if (category !== 'all' && s.category !== category) return false;
      if (featuredOnly && !s.isFeatured) return false;
      if (q) {
        const hay = [
          s.titleBn,
          s.titleEn,
          s.summaryBn,
          s.summaryEn,
          s.authorityNameBn,
          s.authorityNameEn,
          s.officialPortalDomain,
          s.helpline,
          ...s.requiredDocsBn,
          ...s.requiredDocsEn
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'title_asc') {
      filtered = [...filtered].sort((a, b) => a.titleEn.localeCompare(b.titleEn));
    } else if (sort === 'newest') {
      filtered = [...filtered].sort((a, b) => Date.parse(b.lastVerifiedAt) - Date.parse(a.lastVerifiedAt));
    } else {
      filtered = [...filtered].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const paged = filtered.slice((safePage - 1) * limit, safePage * limit);

    res.json({
      services: paged,
      stats: {
        totalServices: allServices.length,
        featuredCount: allServices.filter(s => s.isFeatured).length,
        categoryCount: new Set(allServices.map(s => s.category)).size,
        govPortalCount: allServices.filter(s => s.officialPortalDomain.includes('.gov.bd')).length
      },
      categories: Array.from(new Set(allServices.map(s => s.category))),
      total,
      page: safePage,
      totalPages
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch Bangladesh Digital Services directory.');
  }
});

app.get('/api/portal/bd-services/:slug', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const slug = decodeURIComponent(String(req.params.slug || '')).trim();
    const [row] = await db
      .select()
      .from(portalBdServices)
      .where(and(eq(portalBdServices.isPublished, true), or(eq(portalBdServices.slug, slug), eq(portalBdServices.externalId, slug))))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: 'ডিজিটাল সেবা গাইডটি পাওয়া যায়নি। / Digital service guide not found.' });
    }

    const allRows = await db
      .select()
      .from(portalBdServices)
      .where(eq(portalBdServices.isPublished, true))
      .orderBy(portalBdServices.sortOrder);

    const service = serializePortalBdService(row);
    const others = allRows.map(serializePortalBdService).filter(s => s.id !== service.id);
    const sameCategory = others.filter(s => s.category === service.category);
    const fallbackOthers = others.filter(s => s.category !== service.category);
    const relatedServices = [...sameCategory, ...fallbackOthers].slice(0, 4);

    res.json({ service, relatedServices });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch digital service guide details.');
  }
});

app.get('/api/admin/portal/bd-services', requireAuth, requireRole(AI_ADMIN_READ_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(portalBdServices).orderBy(portalBdServices.sortOrder, desc(portalBdServices.createdAt));
    res.json({ services: rows.map(serializePortalBdService) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch admin BD services list.');
  }
});

app.post('/api/admin/portal/bd-services', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const titleBn = String(b.titleBn || '').trim();
    const titleEn = String(b.titleEn || '').trim();
    const category = String(b.category || '').trim();
    const officialPortalUrl = sanitizePortalLink(b.officialPortalUrl);
    const imageUrl = sanitizePortalLink(b.imageUrl) || '/assets/images/blue_certificate_document_file_1794989946501.jpg';

    if (!titleBn || !titleEn || !category || !officialPortalUrl) {
      return res.status(400).json({ error: 'সেবার শিরোনাম, ক্যাটাগরি ও বৈধ অফিসিয়াল পোর্টাল URL আবশ্যক।' });
    }

    const extId = `bd_${Date.now().toString(36)}`;
    const slug = String(b.slug || createSlug(titleEn, extId.slice(-4))).trim().toLowerCase();
    let domain = String(b.officialPortalDomain || '').trim();
    if (!domain) {
      try {
        domain = new URL(officialPortalUrl).hostname.replace(/^www\./, '');
      } catch {
        domain = officialPortalUrl;
      }
    }

    const [created] = await db
      .insert(portalBdServices)
      .values({
        externalId: extId,
        slug,
        titleBn,
        titleEn,
        summaryBn: String(b.summaryBn || titleBn).trim(),
        summaryEn: String(b.summaryEn || titleEn).trim(),
        descriptionBn: String(b.descriptionBn || titleBn).trim(),
        descriptionEn: String(b.descriptionEn || titleEn).trim(),
        category,
        authorityNameBn: String(b.authorityNameBn || 'সংশ্লিষ্ট কর্তৃপক্ষ').trim(),
        authorityNameEn: String(b.authorityNameEn || 'Concerned Authority').trim(),
        officialPortalUrl,
        officialPortalDomain: domain,
        imageUrl,
        isFeatured: Boolean(b.isFeatured),
        feeSummaryBn: String(b.feeSummaryBn || '').trim(),
        feeSummaryEn: String(b.feeSummaryEn || '').trim(),
        processingTimeBn: String(b.processingTimeBn || '').trim(),
        processingTimeEn: String(b.processingTimeEn || '').trim(),
        helpline: String(b.helpline || '').trim(),
        requiredDocsBn: Array.isArray(b.requiredDocsBn) ? b.requiredDocsBn.map(String) : [],
        requiredDocsEn: Array.isArray(b.requiredDocsEn) ? b.requiredDocsEn.map(String) : [],
        stepsBn: Array.isArray(b.stepsBn) ? b.stepsBn.map(String) : [],
        stepsEn: Array.isArray(b.stepsEn) ? b.stepsEn.map(String) : [],
        tipsBn: Array.isArray(b.tipsBn) ? b.tipsBn.map(String) : [],
        tipsEn: Array.isArray(b.tipsEn) ? b.tipsEn.map(String) : [],
        faqsBn: Array.isArray(b.faqsBn) ? b.faqsBn : [],
        faqsEn: Array.isArray(b.faqsEn) ? b.faqsEn : [],
        lastVerifiedAt: new Date().toISOString(),
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder || 50)
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_bd_service_created',
      targetTable: 'portal_bd_services',
      targetId: created.externalId,
      afterJson: { slug: created.slug }
    });

    res.status(201).json({ service: serializePortalBdService(created) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create BD service guide.');
  }
});

app.patch('/api/admin/portal/bd-services/:externalId', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [existing] = await db.select().from(portalBdServices).where(eq(portalBdServices.externalId, extId)).limit(1);
    if (!existing) return res.status(404).json({ error: 'ডিজিটাল সেবা গাইডটি পাওয়া যায়নি।' });

    const b = req.body || {};
    const nextPortalUrl = b.officialPortalUrl !== undefined ? sanitizePortalLink(b.officialPortalUrl) : existing.officialPortalUrl;
    if (!nextPortalUrl) return res.status(400).json({ error: 'বৈধ অফিসিয়াল পোর্টাল URL দিন।' });

    const [updated] = await db
      .update(portalBdServices)
      .set({
        titleBn: b.titleBn !== undefined ? String(b.titleBn).trim() : existing.titleBn,
        titleEn: b.titleEn !== undefined ? String(b.titleEn).trim() : existing.titleEn,
        summaryBn: b.summaryBn !== undefined ? String(b.summaryBn).trim() : existing.summaryBn,
        summaryEn: b.summaryEn !== undefined ? String(b.summaryEn).trim() : existing.summaryEn,
        descriptionBn: b.descriptionBn !== undefined ? String(b.descriptionBn).trim() : existing.descriptionBn,
        descriptionEn: b.descriptionEn !== undefined ? String(b.descriptionEn).trim() : existing.descriptionEn,
        category: b.category !== undefined ? String(b.category).trim() : existing.category,
        officialPortalUrl: nextPortalUrl,
        feeSummaryBn: b.feeSummaryBn !== undefined ? String(b.feeSummaryBn).trim() : existing.feeSummaryBn,
        feeSummaryEn: b.feeSummaryEn !== undefined ? String(b.feeSummaryEn).trim() : existing.feeSummaryEn,
        processingTimeBn: b.processingTimeBn !== undefined ? String(b.processingTimeBn).trim() : existing.processingTimeBn,
        processingTimeEn: b.processingTimeEn !== undefined ? String(b.processingTimeEn).trim() : existing.processingTimeEn,
        helpline: b.helpline !== undefined ? String(b.helpline).trim() : existing.helpline,
        isFeatured: b.isFeatured !== undefined ? Boolean(b.isFeatured) : existing.isFeatured,
        lastVerifiedAt: new Date().toISOString(),
        isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : existing.isPublished,
        updatedAt: new Date()
      })
      .where(eq(portalBdServices.externalId, extId))
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_bd_service_updated',
      targetTable: 'portal_bd_services',
      targetId: extId
    });

    res.json({ service: serializePortalBdService(updated) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update BD service guide.');
  }
});

app.delete('/api/admin/portal/bd-services/:externalId', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [deleted] = await db.delete(portalBdServices).where(eq(portalBdServices.externalId, extId)).returning();
    if (!deleted) return res.status(404).json({ error: 'ডিজিটাল সেবা গাইডটি পাওয়া যায়নি।' });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_bd_service_deleted',
      targetTable: 'portal_bd_services',
      targetId: extId
    });
    res.json({ deleted: true, id: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete BD service guide.');
  }
});

// ---------------------------------------------------------------------------
// 9E. PHASE 4 GROUP 4 — KNOWLEDGE & EVERGREEN GUIDES PLATFORM API
// ---------------------------------------------------------------------------

function serializePortalGuide(row: typeof portalGuides.$inferSelect) {
  return {
    id: row.externalId,
    slug: row.slug,
    titleBn: row.titleBn,
    titleEn: row.titleEn,
    excerptBn: row.excerptBn,
    excerptEn: row.excerptEn,
    category: row.category,
    authorNameBn: row.authorNameBn,
    authorNameEn: row.authorNameEn,
    coverImage: row.coverImage,
    readMinutes: Number(row.readMinutes || 5),
    isFeatured: Boolean(row.isFeatured),
    isEvergreen: Boolean(row.isEvergreen),
    tagsBn: Array.isArray(row.tagsBn) ? row.tagsBn : [],
    tagsEn: Array.isArray(row.tagsEn) ? row.tagsEn : [],
    keyTakeawaysBn: Array.isArray(row.keyTakeawaysBn) ? row.keyTakeawaysBn : [],
    keyTakeawaysEn: Array.isArray(row.keyTakeawaysEn) ? row.keyTakeawaysEn : [],
    sectionsBn: Array.isArray(row.sectionsBn) ? row.sectionsBn : [],
    sectionsEn: Array.isArray(row.sectionsEn) ? row.sectionsEn : [],
    faqsBn: Array.isArray(row.faqsBn) ? row.faqsBn : [],
    faqsEn: Array.isArray(row.faqsEn) ? row.faqsEn : [],
    relatedToolSlugs: Array.isArray(row.relatedToolSlugs) ? row.relatedToolSlugs : [],
    lastUpdatedAt: row.lastUpdatedAt,
    isPublished: Boolean(row.isPublished),
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString()
  };
}

app.get('/api/portal/guides', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(portalGuides)
      .where(eq(portalGuides.isPublished, true))
      .orderBy(portalGuides.sortOrder, desc(portalGuides.createdAt));

    const allGuides = rows.map(serializePortalGuide);
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
    const featuredOnly = req.query.featured === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';
    const page = Math.max(1, Number(req.query.page || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24) || 24));

    let filtered = allGuides.filter(g => {
      if (category !== 'all' && g.category !== category) return false;
      if (featuredOnly && !g.isFeatured) return false;
      if (q) {
        const hay = [
          g.titleBn,
          g.titleEn,
          g.excerptBn,
          g.excerptEn,
          g.authorNameBn,
          g.authorNameEn,
          ...g.tagsBn,
          ...g.tagsEn,
          ...g.keyTakeawaysBn,
          ...g.keyTakeawaysEn
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'title_asc') {
      filtered = [...filtered].sort((a, b) => a.titleEn.localeCompare(b.titleEn));
    } else if (sort === 'newest') {
      filtered = [...filtered].sort((a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt));
    } else if (sort === 'read_time_asc') {
      filtered = [...filtered].sort((a, b) => a.readMinutes - b.readMinutes);
    } else {
      filtered = [...filtered].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const paged = filtered.slice((safePage - 1) * limit, safePage * limit);

    res.json({
      guides: paged,
      stats: {
        totalGuides: allGuides.length,
        featuredCount: allGuides.filter(g => g.isFeatured).length,
        evergreenCount: allGuides.filter(g => g.isEvergreen).length,
        categoryCount: new Set(allGuides.map(g => g.category)).size
      },
      categories: Array.from(new Set(allGuides.map(g => g.category))),
      total,
      page: safePage,
      totalPages
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch knowledge guides.');
  }
});

app.get('/api/portal/guides/:slug', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const slug = decodeURIComponent(String(req.params.slug || '')).trim();
    const [row] = await db
      .select()
      .from(portalGuides)
      .where(and(eq(portalGuides.isPublished, true), or(eq(portalGuides.slug, slug), eq(portalGuides.externalId, slug))))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: 'গাইডটি পাওয়া যায়নি। / Guide not found.' });
    }

    const allRows = await db
      .select()
      .from(portalGuides)
      .where(eq(portalGuides.isPublished, true))
      .orderBy(portalGuides.sortOrder);

    const guide = serializePortalGuide(row);
    const others = allRows.map(serializePortalGuide).filter(g => g.id !== guide.id);
    const sameCategory = others.filter(g => g.category === guide.category);
    const fallbackOthers = others.filter(g => g.category !== guide.category);
    const relatedGuides = [...sameCategory, ...fallbackOthers].slice(0, 4);

    res.json({ guide, relatedGuides });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch guide article details.');
  }
});

app.get('/api/admin/portal/guides', requireAuth, requireRole(AI_ADMIN_READ_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(portalGuides).orderBy(portalGuides.sortOrder, desc(portalGuides.createdAt));
    res.json({ guides: rows.map(serializePortalGuide) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch admin guides list.');
  }
});

app.post('/api/admin/portal/guides', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const titleBn = String(b.titleBn || '').trim();
    const titleEn = String(b.titleEn || '').trim();
    const category = String(b.category || '').trim();
    const coverImage = sanitizePortalLink(b.coverImage) || '/assets/images/freelance_upwork_guide_1794989790898.jpg';

    if (!titleBn || !titleEn || !category) {
      return res.status(400).json({ error: 'গাইডের বাংলা ও ইংরেজি শিরোনাম এবং ক্যাটাগরি আবশ্যক।' });
    }

    const extId = `guide_${Date.now().toString(36)}`;
    const slug = String(b.slug || createSlug(titleEn, extId.slice(-4))).trim().toLowerCase();

    const [created] = await db
      .insert(portalGuides)
      .values({
        externalId: extId,
        slug,
        titleBn,
        titleEn,
        excerptBn: String(b.excerptBn || titleBn).trim(),
        excerptEn: String(b.excerptEn || titleEn).trim(),
        category,
        authorNameBn: String(b.authorNameBn || 'এখানেই এডিটোরিয়াল ডেস্ক').trim(),
        authorNameEn: String(b.authorNameEn || 'Akhanei.Com Editorial Desk').trim(),
        coverImage,
        readMinutes: Math.max(1, Number(b.readMinutes || 5)),
        isFeatured: Boolean(b.isFeatured),
        isEvergreen: b.isEvergreen !== false,
        tagsBn: Array.isArray(b.tagsBn) ? b.tagsBn.map(String) : [],
        tagsEn: Array.isArray(b.tagsEn) ? b.tagsEn.map(String) : [],
        keyTakeawaysBn: Array.isArray(b.keyTakeawaysBn) ? b.keyTakeawaysBn.map(String) : [],
        keyTakeawaysEn: Array.isArray(b.keyTakeawaysEn) ? b.keyTakeawaysEn.map(String) : [],
        sectionsBn: Array.isArray(b.sectionsBn) ? b.sectionsBn : [],
        sectionsEn: Array.isArray(b.sectionsEn) ? b.sectionsEn : [],
        faqsBn: Array.isArray(b.faqsBn) ? b.faqsBn : [],
        faqsEn: Array.isArray(b.faqsEn) ? b.faqsEn : [],
        relatedToolSlugs: Array.isArray(b.relatedToolSlugs) ? b.relatedToolSlugs.map(String) : [],
        lastUpdatedAt: new Date().toISOString(),
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder || 50)
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_guide_created',
      targetTable: 'portal_guides',
      targetId: created.externalId,
      afterJson: { slug: created.slug }
    });

    res.status(201).json({ guide: serializePortalGuide(created) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create guide.');
  }
});

app.patch('/api/admin/portal/guides/:externalId', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [existing] = await db.select().from(portalGuides).where(eq(portalGuides.externalId, extId)).limit(1);
    if (!existing) return res.status(404).json({ error: 'গাইডটি পাওয়া যায়নি।' });

    const b = req.body || {};
    const nextCover = b.coverImage !== undefined ? sanitizePortalLink(b.coverImage) : existing.coverImage;
    const [updated] = await db
      .update(portalGuides)
      .set({
        titleBn: b.titleBn !== undefined ? String(b.titleBn).trim() : existing.titleBn,
        titleEn: b.titleEn !== undefined ? String(b.titleEn).trim() : existing.titleEn,
        excerptBn: b.excerptBn !== undefined ? String(b.excerptBn).trim() : existing.excerptBn,
        excerptEn: b.excerptEn !== undefined ? String(b.excerptEn).trim() : existing.excerptEn,
        category: b.category !== undefined ? String(b.category).trim() : existing.category,
        authorNameBn: b.authorNameBn !== undefined ? String(b.authorNameBn).trim() : existing.authorNameBn,
        authorNameEn: b.authorNameEn !== undefined ? String(b.authorNameEn).trim() : existing.authorNameEn,
        coverImage: nextCover || existing.coverImage,
        readMinutes: b.readMinutes !== undefined ? Math.max(1, Number(b.readMinutes)) : existing.readMinutes,
        tagsBn: Array.isArray(b.tagsBn) ? b.tagsBn.map(String) : existing.tagsBn,
        tagsEn: Array.isArray(b.tagsEn) ? b.tagsEn.map(String) : existing.tagsEn,
        keyTakeawaysBn: Array.isArray(b.keyTakeawaysBn) ? b.keyTakeawaysBn.map(String) : existing.keyTakeawaysBn,
        keyTakeawaysEn: Array.isArray(b.keyTakeawaysEn) ? b.keyTakeawaysEn.map(String) : existing.keyTakeawaysEn,
        sectionsBn: Array.isArray(b.sectionsBn) ? b.sectionsBn : existing.sectionsBn,
        sectionsEn: Array.isArray(b.sectionsEn) ? b.sectionsEn : existing.sectionsEn,
        faqsBn: Array.isArray(b.faqsBn) ? b.faqsBn : existing.faqsBn,
        faqsEn: Array.isArray(b.faqsEn) ? b.faqsEn : existing.faqsEn,
        relatedToolSlugs: Array.isArray(b.relatedToolSlugs) ? b.relatedToolSlugs.map(String) : existing.relatedToolSlugs,
        isFeatured: b.isFeatured !== undefined ? Boolean(b.isFeatured) : existing.isFeatured,
        isEvergreen: b.isEvergreen !== undefined ? Boolean(b.isEvergreen) : existing.isEvergreen,
        lastUpdatedAt: new Date().toISOString(),
        isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : existing.isPublished,
        updatedAt: new Date()
      })
      .where(eq(portalGuides.externalId, extId))
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_guide_updated',
      targetTable: 'portal_guides',
      targetId: extId
    });

    res.json({ guide: serializePortalGuide(updated) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update guide.');
  }
});

app.delete('/api/admin/portal/guides/:externalId', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [deleted] = await db.delete(portalGuides).where(eq(portalGuides.externalId, extId)).returning();
    if (!deleted) return res.status(404).json({ error: 'গাইডটি পাওয়া যায়নি।' });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_guide_deleted',
      targetTable: 'portal_guides',
      targetId: extId
    });
    res.json({ deleted: true, id: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete guide.');
  }
});

// ---------------------------------------------------------------------------
// 9F. PHASE 5 — MERCHANTS CRUD, SMART TOOL CONFIGS & REAL ANALYTICS TELEMETRY
// ---------------------------------------------------------------------------

app.post('/api/admin/portal/merchants', requireAuth, requireRole(DEAL_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const nameBn = String(b.nameBn || '').trim();
    const nameEn = String(b.nameEn || '').trim();
    const websiteUrl = sanitizePortalLink(b.websiteUrl);
    if (!nameBn || !nameEn || !websiteUrl) {
      return res.status(400).json({ error: 'মার্চেন্টের বাংলা/ইংরেজি নাম ও অফিসিয়াল ওয়েবসাইট URL আবশ্যক।' });
    }
    const extId = `merch_${Date.now().toString(36)}`;
    const slug = String(b.slug || createSlug(nameEn, extId.slice(-4))).trim().toLowerCase();
    const logoUrl = sanitizePortalLink(b.logoUrl) || '/assets/aistudio/akhanei_e0b8ec04.png';

    const [created] = await db
      .insert(portalDealMerchants)
      .values({
        externalId: extId,
        slug,
        nameBn,
        nameEn,
        logoUrl,
        websiteUrl,
        descriptionBn: String(b.descriptionBn || nameBn).trim(),
        descriptionEn: String(b.descriptionEn || nameEn).trim(),
        isVerified: b.isVerified !== false,
        isAffiliatePartner: Boolean(b.isAffiliatePartner),
        disclosureNoteBn: String(b.disclosureNoteBn || '').trim(),
        disclosureNoteEn: String(b.disclosureNoteEn || '').trim()
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'portal_merchant_created',
      targetTable: 'portal_deal_merchants',
      targetId: created.externalId,
      afterJson: { slug: created.slug, isAffiliatePartner: created.isAffiliatePartner }
    });

    res.status(201).json({ merchant: serializeDealMerchant(created, new Map()) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create merchant.');
  }
});

app.patch('/api/admin/portal/merchants/:externalId', requireAuth, requireRole(DEAL_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId || '').trim();
    const [existing] = await db.select().from(portalDealMerchants).where(eq(portalDealMerchants.externalId, extId)).limit(1);
    if (!existing) return res.status(404).json({ error: 'মার্চেন্ট পাওয়া যায়নি।' });

    const b = req.body || {};
    const nextWeb = b.websiteUrl !== undefined ? sanitizePortalLink(b.websiteUrl) : existing.websiteUrl;
    if (!nextWeb) return res.status(400).json({ error: 'সঠিক ওয়েবসাইট URL প্রদান করুন।' });

    const [updated] = await db
      .update(portalDealMerchants)
      .set({
        nameBn: b.nameBn !== undefined ? String(b.nameBn).trim() : existing.nameBn,
        nameEn: b.nameEn !== undefined ? String(b.nameEn).trim() : existing.nameEn,
        websiteUrl: nextWeb,
        descriptionBn: b.descriptionBn !== undefined ? String(b.descriptionBn).trim() : existing.descriptionBn,
        descriptionEn: b.descriptionEn !== undefined ? String(b.descriptionEn).trim() : existing.descriptionEn,
        isVerified: b.isVerified !== undefined ? Boolean(b.isVerified) : existing.isVerified,
        isAffiliatePartner: b.isAffiliatePartner !== undefined ? Boolean(b.isAffiliatePartner) : existing.isAffiliatePartner,
        disclosureNoteBn: b.disclosureNoteBn !== undefined ? String(b.disclosureNoteBn).trim() : existing.disclosureNoteBn,
        disclosureNoteEn: b.disclosureNoteEn !== undefined ? String(b.disclosureNoteEn).trim() : existing.disclosureNoteEn,
        updatedAt: new Date()
      })
      .where(eq(portalDealMerchants.externalId, extId))
      .returning();

    res.json({ merchant: serializeDealMerchant(updated, new Map()) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update merchant.');
  }
});

app.get('/api/portal/smart-tools', async (_req: Request, res: Response) => {
  try {
    const rows = await db.select().from(portalSmartToolConfigs);
    res.json({ configs: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load smart tool configs.');
  }
});

app.get('/api/admin/portal/smart-tools', requireAuth, requireRole(AI_ADMIN_READ_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(portalSmartToolConfigs);
    const configMap = new Map(rows.map(r => [r.slug, r]));
    const tools = PHASE3_TOOLS.map((tool, index) => {
      const cfg = configMap.get(tool.slug);
      return {
        slug: tool.slug,
        view: tool.view,
        group: tool.group,
        titleBn: tool.titleBn,
        titleEn: tool.titleEn,
        defaultSeoTitleBn: tool.seoTitleBn,
        defaultSeoTitleEn: tool.seoTitleEn,
        defaultSeoDescBn: tool.seoDescBn,
        defaultSeoDescEn: tool.seoDescEn,
        isEnabled: cfg ? Boolean(cfg.isEnabled) : true,
        isFeatured: cfg ? Boolean(cfg.isFeatured) : false,
        sortOrder: cfg ? Number(cfg.sortOrder) : index,
        seoTitleBnOverride: cfg?.seoTitleBnOverride || null,
        seoTitleEnOverride: cfg?.seoTitleEnOverride || null,
        seoDescBnOverride: cfg?.seoDescBnOverride || null,
        seoDescEnOverride: cfg?.seoDescEnOverride || null,
        updatedBy: cfg?.updatedBy || null,
        updatedAt: cfg?.updatedAt ? cfg.updatedAt.toISOString() : null
      };
    }).sort((a, b) => a.sortOrder - b.sortOrder);
    res.json({ tools });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load smart tool admin controls.');
  }
});

app.put('/api/admin/portal/smart-tools/:slug', requireAuth, requireRole(AI_ADMIN_ROLES), async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const matched = findToolBySlug(slug);
    if (!matched) {
      return res.status(404).json({ error: 'স্মার্ট টুল পাওয়া যায়নি।' });
    }
    const b = req.body || {};
    const [saved] = await db
      .insert(portalSmartToolConfigs)
      .values({
        slug,
        isEnabled: b.isEnabled !== false,
        isFeatured: Boolean(b.isFeatured),
        sortOrder: Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 0,
        seoTitleBnOverride: typeof b.seoTitleBnOverride === 'string' && b.seoTitleBnOverride.trim() ? b.seoTitleBnOverride.trim() : null,
        seoTitleEnOverride: typeof b.seoTitleEnOverride === 'string' && b.seoTitleEnOverride.trim() ? b.seoTitleEnOverride.trim() : null,
        seoDescBnOverride: typeof b.seoDescBnOverride === 'string' && b.seoDescBnOverride.trim() ? b.seoDescBnOverride.trim() : null,
        seoDescEnOverride: typeof b.seoDescEnOverride === 'string' && b.seoDescEnOverride.trim() ? b.seoDescEnOverride.trim() : null,
        updatedBy: req.dbUser!.uid
      })
      .onConflictDoUpdate({
        target: portalSmartToolConfigs.slug,
        set: {
          isEnabled: b.isEnabled !== false,
          isFeatured: Boolean(b.isFeatured),
          sortOrder: Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 0,
          seoTitleBnOverride: typeof b.seoTitleBnOverride === 'string' && b.seoTitleBnOverride.trim() ? b.seoTitleBnOverride.trim() : null,
          seoTitleEnOverride: typeof b.seoTitleEnOverride === 'string' && b.seoTitleEnOverride.trim() ? b.seoTitleEnOverride.trim() : null,
          seoDescBnOverride: typeof b.seoDescBnOverride === 'string' && b.seoDescBnOverride.trim() ? b.seoDescBnOverride.trim() : null,
          seoDescEnOverride: typeof b.seoDescEnOverride === 'string' && b.seoDescEnOverride.trim() ? b.seoDescEnOverride.trim() : null,
          updatedBy: req.dbUser!.uid,
          updatedAt: new Date()
        }
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'smart_tool_config_updated',
      targetTable: 'portal_smart_tool_configs',
      targetId: slug,
      afterJson: { isEnabled: saved.isEnabled, isFeatured: saved.isFeatured }
    });

    res.json({ config: saved });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save smart tool configuration.');
  }
});

app.post('/api/portal/track-event', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const eventType = String(b.eventType || '').trim();
    const moduleName = String(b.module || '').trim();
    const allowedEventTypes = new Set([
      'affiliate_click',
      'deal_outbound',
      'ai_tool_outbound',
      'bd_service_outbound',
      'tool_usage',
      'page_view'
    ]);
    const allowedModules = new Set(['deals', 'ai_tools', 'bd_services', 'guides', 'tools', 'calculators']);
    if (!allowedEventTypes.has(eventType) || !allowedModules.has(moduleName)) {
      return res.status(400).json({ error: 'Invalid event telemetry payload.' });
    }
    const safeTargetUrl = sanitizePortalLink(b.targetUrl) || '';
    const [created] = await db
      .insert(portalAnalyticsEvents)
      .values({
        externalId: `pae_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        eventType,
        module: moduleName,
        itemId: String(b.itemId || '').trim().slice(0, 120),
        itemSlug: String(b.itemSlug || '').trim().slice(0, 160),
        itemTitle: String(b.itemTitle || '').trim().slice(0, 200),
        targetUrl: safeTargetUrl.slice(0, 500),
        referrerPath: String(b.referrerPath || '').trim().slice(0, 240)
      })
      .returning();
    res.status(201).json({ recorded: true, id: created.externalId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record portal telemetry.');
  }
});

const ANALYTICS_VIEW_ROLES = [
  'master_super_admin',
  'super_admin',
  'admin',
  'editor',
  'content_manager',
  'analyst',
  'operations_manager',
  'finance_manager',
  'vendor_manager',
  'advertisement_manager',
  'content_moderator'
];

app.get('/api/admin/portal/analytics-overview', requireAuth, requireRole(ANALYTICS_VIEW_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const [dealRows, merchantRows, aiRows, svcRows, guideRows, toolCfgRows, userRows, eventRows] = await Promise.all([
      db.select().from(portalDeals),
      db.select().from(portalDealMerchants),
      db.select().from(portalAiTools),
      db.select().from(portalBdServices),
      db.select().from(portalGuides),
      db.select().from(portalSmartToolConfigs),
      db.select().from(users),
      db.select().from(portalAnalyticsEvents).orderBy(desc(portalAnalyticsEvents.createdAt)).limit(500)
    ]);

    const clickMap = new Map<string, { itemSlug: string; itemTitle: string; module: string; clicks: number; lastClickedAt: string }>();
    const clicksByModule = new Map<string, number>();
    let affiliateClicksTotal = 0;
    let sponsoredClicksTotal = 0;

    for (const ev of eventRows) {
      clicksByModule.set(ev.module, (clicksByModule.get(ev.module) || 0) + 1);
      if (ev.eventType === 'affiliate_click') affiliateClicksTotal += 1;
      if (ev.itemSlug) {
        const prev = clickMap.get(`${ev.module}:${ev.itemSlug}`);
        const ts = ev.createdAt ? ev.createdAt.toISOString() : new Date().toISOString();
        if (prev) {
          prev.clicks += 1;
        } else {
          clickMap.set(`${ev.module}:${ev.itemSlug}`, {
            itemSlug: ev.itemSlug,
            itemTitle: ev.itemTitle || ev.itemSlug,
            module: ev.module,
            clicks: 1,
            lastClickedAt: ts
          });
        }
      }
    }

    const dealsPublished = dealRows.filter(d => d.isPublished).length;
    const dealsSponsored = dealRows.filter(d => d.isSponsored).length;
    const dealsExpired = dealRows.filter(d => d.availabilityStatus === 'expired' || isDealPastExpiry(d.expiresAt)).length;
    const aiPublished = aiRows.filter(a => a.isPublished).length;
    const svcPublished = svcRows.filter(s => s.isPublished).length;
    const guidesPublished = guideRows.filter(g => g.isPublished).length;
    const disabledToolsCount = toolCfgRows.filter(t => !t.isEnabled).length;
    const usersSuspended = userRows.filter(u => u.accountStatus === 'suspended' || u.accountStatus === 'deactivated').length;

    const topClickedItems = Array.from(clickMap.values()).sort((a, b) => b.clicks - a.clicks).slice(0, 12);

    res.json({
      counts: {
        dealsTotal: dealRows.length,
        dealsPublished,
        dealsSponsored,
        dealsExpired,
        merchantsTotal: merchantRows.length,
        aiToolsTotal: aiRows.length,
        aiToolsPublished: aiPublished,
        bdServicesTotal: svcRows.length,
        bdServicesPublished: svcPublished,
        guidesTotal: guideRows.length,
        guidesPublished,
        smartToolsTotal: PHASE3_TOOLS.length,
        smartToolsDisabled: disabledToolsCount,
        usersTotal: userRows.length,
        usersSuspended,
        affiliateClicksTotal,
        sponsoredClicksTotal
      },
      moduleDistribution: [
        {
          module: 'deals',
          labelBn: 'ডিলস ও শপিং',
          labelEn: 'Deals & Shopping',
          publishedCount: dealsPublished,
          totalCount: dealRows.length,
          outboundClicks: clicksByModule.get('deals') || 0
        },
        {
          module: 'ai_tools',
          labelBn: 'এআই টুলস ডিরেক্টরি',
          labelEn: 'AI Tools Directory',
          publishedCount: aiPublished,
          totalCount: aiRows.length,
          outboundClicks: clicksByModule.get('ai_tools') || 0
        },
        {
          module: 'bd_services',
          labelBn: 'বাংলাদেশ ডিজিটাল সেবা',
          labelEn: 'BD Digital Services',
          publishedCount: svcPublished,
          totalCount: svcRows.length,
          outboundClicks: clicksByModule.get('bd_services') || 0
        },
        {
          module: 'guides',
          labelBn: 'নলেজ ও গাইডস',
          labelEn: 'Knowledge & Guides',
          publishedCount: guidesPublished,
          totalCount: guideRows.length,
          outboundClicks: clicksByModule.get('guides') || 0
        },
        {
          module: 'tools',
          labelBn: 'স্মার্ট টুলস ও ক্যালকুলেটর',
          labelEn: 'Smart Tools & Calculators',
          publishedCount: Math.max(0, PHASE3_TOOLS.length - disabledToolsCount),
          totalCount: PHASE3_TOOLS.length,
          outboundClicks: (clicksByModule.get('tools') || 0) + (clicksByModule.get('calculators') || 0)
        }
      ],
      topClickedItems,
      recentEvents: eventRows.slice(0, 25).map(ev => ({
        id: ev.externalId,
        eventType: ev.eventType,
        module: ev.module,
        itemId: ev.itemId,
        itemSlug: ev.itemSlug,
        itemTitle: ev.itemTitle,
        targetUrl: ev.targetUrl,
        referrerPath: ev.referrerPath,
        createdAt: ev.createdAt ? ev.createdAt.toISOString() : new Date().toISOString()
      }))
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load portal analytics overview.');
  }
});

// ---------------------------------------------------------------------------
// 15. WEEKLY EDUCATION NEWS (10) & JOB CIRCULARS (10) + FRIDAY 6 AM BDT SCHEDULER
// ---------------------------------------------------------------------------

let weeklySchedulerLock = false;

async function executeWeeklyEducationJobsDigest(
  triggerSource: 'scheduler' | 'admin_manual' | 'startup_catchup',
  weekKeyOverride?: string
): Promise<{ weekKey: string; newsCreated: number; jobsCreated: number; skipped: boolean; message: string }> {
  if (weeklySchedulerLock) {
    return { weekKey: getBangladeshTimeInfo().weekKey, newsCreated: 0, jobsCreated: 0, skipped: true, message: 'Scheduler currently busy.' };
  }
  weeklySchedulerLock = true;
  try {
    await ensureDatabaseSeeded();
    const bdt = getBangladeshTimeInfo();
    const targetWeekKey = (weekKeyOverride || bdt.weekKey).trim();

    if (triggerSource !== 'admin_manual') {
      const [alreadyRan] = await db
        .select()
        .from(scheduledJobRuns)
        .where(
          and(
            eq(scheduledJobRuns.jobName, 'weekly_education_jobs_friday_6am'),
            eq(scheduledJobRuns.weekKey, targetWeekKey),
            eq(scheduledJobRuns.status, 'completed')
          )
        )
        .limit(1);
      if (alreadyRan) {
        return {
          weekKey: targetWeekKey,
          newsCreated: 0,
          jobsCreated: 0,
          skipped: true,
          message: `Weekly batch for ${targetWeekKey} already published.`
        };
      }
    }

    const existingRows = await db
      .select({ titleBn: educationJobPosts.titleBn, slug: educationJobPosts.slug })
      .from(educationJobPosts);
    const existingTitles = new Set(existingRows.map(r => r.titleBn.trim().toLowerCase()));
    const existingSlugs = new Set(existingRows.map(r => r.slug.trim().toLowerCase()));

    const batch = await generateUniqueWeeklyEducationBatch(targetWeekKey, existingTitles, existingSlugs);
    if (batch.length > 0) {
      await db
        .insert(educationJobPosts)
        .values(
          batch.map(item => ({
            externalId: item.externalId,
            slug: item.slug,
            postType: item.postType,
            weekKey: item.weekKey,
            titleBn: item.titleBn,
            titleEn: item.titleEn,
            summaryBn: item.summaryBn,
            summaryEn: item.summaryEn,
            detailsBn: item.detailsBn,
            detailsEn: item.detailsEn,
            organizationBn: item.organizationBn,
            organizationEn: item.organizationEn,
            category: item.category,
            district: item.district,
            deadline: item.deadline || null,
            vacancyCount: item.vacancyCount || null,
            salaryScale: item.salaryScale || null,
            eligibilityBn: item.eligibilityBn || null,
            eligibilityEn: item.eligibilityEn || null,
            applyUrl: item.applyUrl || null,
            sourceUrl: item.sourceUrl || null,
            imageUrl: item.imageUrl,
            isFeatured: item.isFeatured,
            isAutoGenerated: item.isAutoGenerated,
            isPublished: true
          }))
        )
        .onConflictDoNothing();
    }

    const newsCreated = batch.filter(b => b.postType === 'education_news').length;
    const jobsCreated = batch.filter(b => b.postType === 'job_circular').length;

    try {
      await db.insert(scheduledJobRuns).values({
        externalId: `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        jobName: 'weekly_education_jobs_friday_6am',
        weekKey: targetWeekKey,
        triggerSource,
        status: 'completed',
        newsCreated,
        jobsCreated,
        notes: `Auto-published ${newsCreated} unique education news + ${jobsCreated} unique education job circulars for ${targetWeekKey}.`
      });
    } catch (dupErr: unknown) {
      const code = (dupErr as { code?: string })?.code;
      if (code === '23505') {
        return {
          weekKey: targetWeekKey,
          newsCreated: 0,
          jobsCreated: 0,
          skipped: true,
          message: `Weekly batch for ${targetWeekKey} already completed.`
        };
      }
      throw dupErr;
    }

    return {
      weekKey: targetWeekKey,
      newsCreated,
      jobsCreated,
      skipped: false,
      message: `${targetWeekKey} সপ্তাহের ${newsCreated}টি শিক্ষা খবর ও ${jobsCreated}টি চাকরির বিজ্ঞাপন প্রকাশিত হয়েছে।`
    };
  } finally {
    weeklySchedulerLock = false;
  }
}

app.get('/api/education-jobs', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const typeFilter = String(req.query.type || 'all').trim();
    const categoryFilter = String(req.query.category || 'all').trim();
    const q = String(req.query.q || '').trim().toLowerCase();

    const [allRows, runsRows] = await Promise.all([
      db.select().from(educationJobPosts).where(eq(educationJobPosts.isPublished, true)).orderBy(desc(educationJobPosts.publishedAt), desc(educationJobPosts.id)),
      db.select().from(scheduledJobRuns).orderBy(desc(scheduledJobRuns.ranAt)).limit(12)
    ]);

    const filtered = allRows.filter(item => {
      if (typeFilter === 'education_news' || typeFilter === 'job_circular') {
        if (item.postType !== typeFilter) return false;
      }
      if (categoryFilter && categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.titleBn} ${item.titleEn} ${item.summaryBn} ${item.organizationBn} ${item.category} ${item.district}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const bdt = getBangladeshTimeInfo();
    res.json({
      posts: filtered.map(p => ({
        id: p.externalId,
        slug: p.slug,
        postType: p.postType,
        weekKey: p.weekKey,
        titleBn: p.titleBn,
        titleEn: p.titleEn,
        summaryBn: p.summaryBn,
        summaryEn: p.summaryEn,
        detailsBn: p.detailsBn,
        detailsEn: p.detailsEn,
        organizationBn: p.organizationBn,
        organizationEn: p.organizationEn,
        category: p.category,
        district: p.district,
        deadline: p.deadline,
        vacancyCount: p.vacancyCount,
        salaryScale: p.salaryScale,
        eligibilityBn: p.eligibilityBn,
        eligibilityEn: p.eligibilityEn,
        applyUrl: p.applyUrl,
        sourceUrl: p.sourceUrl,
        imageUrl: p.imageUrl,
        isFeatured: p.isFeatured,
        isAutoGenerated: p.isAutoGenerated,
        isPublished: p.isPublished,
        publishedAt: p.publishedAt ? p.publishedAt.toISOString() : new Date().toISOString(),
        createdAt: p.createdAt ? p.createdAt.toISOString() : new Date().toISOString()
      })),
      schedule: {
        currentWeekKey: bdt.weekKey,
        nextFriday6AmBdtIso: getNextFriday6AmBdtIso(),
        timezone: 'Asia/Dhaka (UTC+6)',
        cronLabelBn: 'প্রতি শুক্রবার সকাল ০৬:০০ মিনিট (বাংলাদেশ সময়)',
        totalNews: allRows.filter(r => r.postType === 'education_news').length,
        totalJobs: allRows.filter(r => r.postType === 'job_circular').length,
        recentRuns: runsRows.map(r => ({
          id: r.externalId,
          jobName: r.jobName,
          weekKey: r.weekKey,
          triggerSource: r.triggerSource,
          status: r.status,
          newsCreated: r.newsCreated,
          jobsCreated: r.jobsCreated,
          notes: r.notes,
          ranAt: r.ranAt ? r.ranAt.toISOString() : new Date().toISOString()
        }))
      }
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch weekly education news & jobs.');
  }
});

app.get('/api/education-jobs/:slug', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const slug = decodeURIComponent(String(req.params.slug || '').trim());
    const [row] = await db
      .select()
      .from(educationJobPosts)
      .where(or(eq(educationJobPosts.slug, slug), eq(educationJobPosts.externalId, slug)))
      .limit(1);
    if (!row) return res.status(404).json({ error: 'পোস্টটি পাওয়া যায়নি।' });
    res.json({ post: { ...row, id: row.externalId } });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load education/job detail.');
  }
});

app.post(
  '/api/admin/education-jobs',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const b = req.body || {};
      const titleBn = String(b.titleBn || '').trim();
      if (!titleBn) return res.status(400).json({ error: 'বাংলা শিরোনাম আবশ্যক।' });
      const postType = b.postType === 'job_circular' ? 'job_circular' : 'education_news';
      const extId = `edu_man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const slug = createSlug(String(b.titleEn || titleBn), extId.slice(-5));
      const weekKey = String(b.weekKey || getBangladeshTimeInfo().weekKey);
      const [created] = await db
        .insert(educationJobPosts)
        .values({
          externalId: extId,
          slug,
          postType,
          weekKey,
          titleBn,
          titleEn: String(b.titleEn || titleBn),
          summaryBn: String(b.summaryBn || titleBn),
          summaryEn: String(b.summaryEn || b.summaryBn || titleBn),
          detailsBn: String(b.detailsBn || b.summaryBn || titleBn),
          detailsEn: String(b.detailsEn || b.summaryEn || b.titleEn || titleBn),
          organizationBn: String(b.organizationBn || 'বাংলাদেশ শিক্ষা ও নিয়োগ ডেস্ক'),
          organizationEn: String(b.organizationEn || 'Bangladesh Education & Job Desk'),
          category: String(b.category || (postType === 'job_circular' ? 'শিক্ষা চাকরির বিজ্ঞাপন' : 'শিক্ষা খবর')),
          district: String(b.district || 'সারা বাংলাদেশ'),
          deadline: b.deadline ? String(b.deadline) : null,
          vacancyCount: b.vacancyCount ? String(b.vacancyCount) : null,
          salaryScale: b.salaryScale ? String(b.salaryScale) : null,
          eligibilityBn: b.eligibilityBn ? String(b.eligibilityBn) : null,
          eligibilityEn: b.eligibilityEn ? String(b.eligibilityEn) : null,
          applyUrl: b.applyUrl ? sanitizeSafeUrl(b.applyUrl, true) : null,
          sourceUrl: b.sourceUrl ? sanitizeSafeUrl(b.sourceUrl, true) : null,
          imageUrl: sanitizeSafeUrl(b.imageUrl, true) || '/assets/images/bcs_books_stack_1794989749869.jpg',
          isFeatured: Boolean(b.isFeatured),
          isAutoGenerated: false,
          isPublished: b.isPublished !== false
        })
        .returning();
      res.status(201).json({ post: { ...created, id: created.externalId } });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'শিক্ষা/চাকরির পোস্ট তৈরি করা যায়নি।');
    }
  }
);

app.post(
  '/api/admin/education-jobs/run-weekly',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const requestedWeekKey = typeof req.body?.weekKey === 'string' && req.body.weekKey.trim()
        ? req.body.weekKey.trim()
        : `${getBangladeshTimeInfo().weekKey}-M${Date.now().toString().slice(-3)}`;
      const result = await executeWeeklyEducationJobsDigest('admin_manual', requestedWeekKey);
      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'run_weekly_education_jobs_digest',
        targetTable: 'education_job_posts',
        targetId: result.weekKey,
        afterJson: result
      });
      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'সাপ্তাহিক শিক্ষা ও চাকরি বুলেটিন চালানো যায়নি।');
    }
  }
);

app.delete(
  '/api/admin/education-jobs/:externalId',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = String(req.params.externalId || '').trim();
      const deleted = await db.delete(educationJobPosts).where(eq(educationJobPosts.externalId, extId)).returning();
      if (!deleted.length) return res.status(404).json({ error: 'পোস্ট পাওয়া যায়নি।' });
      res.json({ deleted: true, externalId: extId });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'পোস্ট মুছে ফেলা যায়নি।');
    }
  }
);

// ---------------------------------------------------------------------------
// 16. REAL VISITOR / SERVICE RECEIVER COUNTER & MOBILE LOCATION INTELLIGENCE
// ---------------------------------------------------------------------------

const visitTrackLimiter = createRateLimiter('site_visit', 120, 60_000);
app.post('/api/analytics/visit', visitTrackLimiter, optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const visitorKey = String(b.visitorKey || '').trim().slice(0, 80);
    if (!visitorKey) {
      return res.status(400).json({ error: 'visitorKey is required.' });
    }
    const { ipHash, ipRegion, deviceType, userAgent } = extractClientIpAndRegion(req);
    const rawEvent = String(b.eventType || '').trim();
    const mappedEvent = rawEvent === 'page_view' ? 'page_visit' : rawEvent;
    const allowedEvents = new Set(['page_visit', 'service_use', 'register', 'login', 'free_order', 'download', 'location_share']);
    const eventType = allowedEvents.has(mappedEvent) ? mappedEvent : 'page_visit';
    const resolvedViewName = String(b.viewName || b.module || 'home').trim().slice(0, 60) || 'home';

    const division = (typeof b.division === 'string' && b.division.trim()) || req.dbUser?.lastDivision || null;
    const district = (typeof b.district === 'string' && b.district.trim()) || req.dbUser?.lastDistrict || null;

    await db.insert(siteVisitorEvents).values({
      externalId: `sv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      visitorKey,
      userUid: req.dbUser?.uid || null,
      userPhone: req.dbUser?.phone || null,
      eventType,
      path: String(b.path || '/').slice(0, 200),
      viewName: resolvedViewName,
      ipHash,
      ipRegion,
      division,
      district,
      deviceType,
      userAgent,
      referrer: String(req.headers.referer || b.referrer || '').slice(0, 240)
    });

    res.json({ tracked: true });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record visitor event.');
  }
});

app.get('/api/admin/visitor-stats', requireAuth, requireRole(ANALYTICS_VIEW_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    const [eventsRows, usersRows, ordersRows] = await Promise.all([
      db.select().from(siteVisitorEvents).orderBy(desc(siteVisitorEvents.createdAt)).limit(5000),
      db.select({ uid: users.uid, phone: users.phone, lastDistrict: users.lastDistrict }).from(users),
      db.select({ paymentMethod: orders.paymentMethod, downloadTokens: orders.downloadTokens }).from(orders)
    ]);

    const nowMs = Date.now();
    const todayStartMs = new Date().setUTCHours(0, 0, 0, 0);
    const sevenDaysMs = nowMs - 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysMs = nowMs - 30 * 24 * 60 * 60 * 1000;

    const allVisitorKeys = new Set<string>();
    const todayVisitorKeys = new Set<string>();
    const weekVisitorKeys = new Set<string>();
    const monthVisitorKeys = new Set<string>();
    const serviceReceiverKeys = new Set<string>();

    const viewCounts = new Map<string, number>();
    const deviceCounts = new Map<string, number>();
    const districtCounts = new Map<string, number>();

    let totalPageVisits = 0;
    let totalFreeOrderEvents = 0;
    let totalDownloadEvents = 0;

    for (const ev of eventsRows) {
      const tsMs = ev.createdAt ? new Date(ev.createdAt).getTime() : nowMs;
      if (ev.visitorKey) {
        allVisitorKeys.add(ev.visitorKey);
        if (tsMs >= todayStartMs) todayVisitorKeys.add(ev.visitorKey);
        if (tsMs >= sevenDaysMs) weekVisitorKeys.add(ev.visitorKey);
        if (tsMs >= thirtyDaysMs) monthVisitorKeys.add(ev.visitorKey);
      }

      if (ev.eventType === 'page_visit' || ev.eventType === 'service_use') {
        totalPageVisits += 1;
        viewCounts.set(ev.viewName || 'home', (viewCounts.get(ev.viewName || 'home') || 0) + 1);
      }
      if (ev.eventType === 'free_order') totalFreeOrderEvents += 1;
      if (ev.eventType === 'download') totalDownloadEvents += 1;
      if (['register', 'login', 'free_order', 'download', 'service_use'].includes(ev.eventType)) {
        serviceReceiverKeys.add(ev.userUid || ev.userPhone || ev.visitorKey);
      }

      deviceCounts.set(ev.deviceType || 'desktop', (deviceCounts.get(ev.deviceType || 'desktop') || 0) + 1);
      const locLabel = ev.district || ev.ipRegion;
      if (locLabel) {
        districtCounts.set(locLabel, (districtCounts.get(locLabel) || 0) + 1);
      }
    }

    const totalDownloadsFromOrders = ordersRows.reduce((sum, ord) => {
      const tokens = Array.isArray(ord.downloadTokens) ? (ord.downloadTokens as Record<string, unknown>[]) : [];
      return sum + tokens.reduce((s, t) => s + Number(t.downloadCount || 0), 0);
    }, 0);

    res.json({
      totalPageVisits,
      uniqueVisitorsAllTime: allVisitorKeys.size,
      uniqueVisitorsToday: todayVisitorKeys.size,
      uniqueVisitorsLast7Days: weekVisitorKeys.size,
      uniqueVisitorsLast30Days: monthVisitorKeys.size,
      totalServiceReceivers: Math.max(serviceReceiverKeys.size, usersRows.filter(u => Boolean(u.phone)).length),
      totalRegisteredUsers: usersRows.length,
      totalPhoneUsers: usersRows.filter(u => isValidBdMobile(u.phone)).length,
      totalFreeOrders: Math.max(totalFreeOrderEvents, ordersRows.length),
      totalDownloads: Math.max(totalDownloadEvents, totalDownloadsFromOrders),
      topPages: Array.from(viewCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([viewName, visits]) => ({ viewName, visits })),
      deviceBreakdown: Array.from(deviceCounts.entries()).map(([deviceType, count]) => ({ deviceType, count })),
      districtBreakdown: Array.from(districtCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([district, count]) => ({ district, count })),
      recentEvents: eventsRows.slice(0, 40).map(ev => ({
        id: ev.externalId,
        visitorKey: ev.visitorKey,
        userPhone: ev.userPhone,
        eventType: ev.eventType,
        path: ev.path,
        viewName: ev.viewName,
        district: ev.district,
        ipRegion: ev.ipRegion,
        deviceType: ev.deviceType,
        createdAt: ev.createdAt ? ev.createdAt.toISOString() : new Date().toISOString()
      }))
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'ভিজিটর ও সেবাগ্রহীতার পরিসংখ্যান লোড করা যায়নি।');
  }
});

// Admin Mobile Number Location & Telecom Intelligence Lookup (Truthful + Consent/Listing Based)
app.get(
  '/api/admin/phone-location',
  requireAuth,
  requireRole(['master_super_admin', 'super_admin', 'admin', 'operations_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const rawPhone = String(req.query.phone || '').trim();
      const normalizedPhone = normalizeBdPhone(rawPhone);
      if (!normalizedPhone || normalizedPhone.length < 5) {
        return res.status(400).json({ error: 'অনুসন্ধানের জন্য বৈধ মোবাইল নম্বর লিখুন।' });
      }

      const rawCarrier = identifyBdCarrier(normalizedPhone);
      const validBd = isValidBdMobile(normalizedPhone);
      const carrier = {
        operatorNameBn: rawCarrier.operator,
        operatorNameEn: rawCarrier.operator,
        prefix: rawCarrier.prefix,
        mnpCaveat: rawCarrier.mnpCaveat,
        isValidBdMobile: validBd,
        e164: validBd ? `+88${normalizedPhone}` : normalizedPhone,
        networkType: validBd ? 'BD Mobile (GSM / 4G / 5G)' : 'Partial / International'
      };
      const tailDigits = normalizedPhone.slice(-8);

      const [userRows, classRows, rentRows, lfRows, donorRows, bizRows, abRows, inqRows, visRows] = await Promise.all([
        db.select().from(users),
        db.select().from(classifiedListings),
        db.select().from(rentalListings),
        db.select().from(lostFoundAnnouncements),
        db.select().from(bloodDonors),
        db.select().from(businessDirectory),
        db.select().from(adBookings),
        db.select().from(inquiries),
        db.select().from(siteVisitorEvents).orderBy(desc(siteVisitorEvents.createdAt)).limit(1000)
      ]);

      const matchesPhone = (val?: string | null) => {
        if (!val) return false;
        const n = normalizeBdPhone(val);
        return n === normalizedPhone || (tailDigits.length >= 6 && n.includes(tailDigits));
      };

      const matchedUsers = userRows
        .filter(u => matchesPhone(u.phone))
        .map(u => ({
          uid: u.uid,
          name: u.name,
          phone: u.phone,
          role: u.role,
          lastDivision: u.lastDivision,
          lastDistrict: u.lastDistrict,
          lastArea: u.lastArea,
          lastIpRegion: u.lastIpRegion,
          lastLocationSource: u.lastLocationSource,
          locationConsentGranted: Boolean(u.locationConsentGranted),
          lastLocationUpdatedAt: u.lastLocationUpdatedAt ? u.lastLocationUpdatedAt.toISOString() : null,
          lastActiveAt: u.lastActiveAt ? u.lastActiveAt.toISOString() : null
        }));

      const matchedListings: {
        sourceType: 'classified' | 'rental' | 'lost_found' | 'blood_donor' | 'directory' | 'ad_booking' | 'inquiry';
        id: string;
        title: string;
        contactName: string;
        phone: string;
        division?: string;
        district?: string;
        upazila?: string;
        createdAt?: string;
      }[] = [];

      for (const a of classRows) {
        if (matchesPhone(a.sellerPhone) || matchesPhone(a.sellerWhatsApp)) {
          matchedListings.push({
            sourceType: 'classified',
            id: a.externalId,
            title: a.title,
            contactName: a.sellerName,
            phone: a.sellerPhone,
            division: a.division,
            district: a.district,
            upazila: a.upazila,
            createdAt: a.createdAt?.toISOString()
          });
        }
      }
      for (const r of rentRows) {
        if (matchesPhone(r.ownerPhone) || matchesPhone(r.ownerWhatsApp)) {
          matchedListings.push({
            sourceType: 'rental',
            id: r.externalId,
            title: r.title,
            contactName: r.ownerName,
            phone: r.ownerPhone,
            division: r.division,
            district: r.district,
            upazila: r.upazila,
            createdAt: r.createdAt?.toISOString()
          });
        }
      }
      for (const lf of lfRows) {
        if (matchesPhone(lf.publisherPhone) || matchesPhone(lf.alternativeContact)) {
          matchedListings.push({
            sourceType: 'lost_found',
            id: lf.externalId,
            title: lf.title,
            contactName: lf.publisherName,
            phone: lf.publisherPhone,
            division: lf.division,
            district: lf.district,
            upazila: lf.upazila,
            createdAt: lf.createdAt?.toISOString()
          });
        }
      }
      for (const d of donorRows) {
        if (matchesPhone(d.phone)) {
          matchedListings.push({
            sourceType: 'blood_donor',
            id: d.externalId,
            title: `রক্তদাতা (${d.bloodGroup})`,
            contactName: d.name,
            phone: d.phone,
            division: d.division,
            district: d.district,
            upazila: d.upazila
          });
        }
      }
      for (const b of bizRows) {
        if (matchesPhone(b.phone) || matchesPhone(b.whatsapp)) {
          matchedListings.push({
            sourceType: 'directory',
            id: b.externalId,
            title: b.businessName,
            contactName: b.category,
            phone: b.phone,
            division: b.division,
            district: b.district,
            createdAt: b.createdAt?.toISOString()
          });
        }
      }
      for (const ab of abRows) {
        if (matchesPhone(ab.contactPhone)) {
          matchedListings.push({
            sourceType: 'ad_booking',
            id: ab.externalId,
            title: `${ab.organizationName || ab.advertiserName} (${ab.placementName})`,
            contactName: ab.advertiserName,
            phone: ab.contactPhone || '',
            createdAt: ab.createdAt?.toISOString()
          });
        }
      }
      for (const iq of inqRows) {
        if (matchesPhone(iq.senderPhone) || matchesPhone(iq.ownerPhone)) {
          matchedListings.push({
            sourceType: 'inquiry',
            id: iq.externalId,
            title: iq.listingTitle || 'ইনকোয়ারি',
            contactName: iq.senderName,
            phone: iq.senderPhone,
            district: iq.senderDistrict || undefined,
            createdAt: iq.createdAt?.toISOString()
          });
        }
      }

      const recentVisitorSessions = visRows
        .filter(v => matchesPhone(v.userPhone))
        .slice(0, 15)
        .map(v => ({
          id: v.externalId,
          eventType: v.eventType,
          viewName: v.viewName,
          division: v.division,
          district: v.district,
          ipRegion: v.ipRegion,
          deviceType: v.deviceType,
          createdAt: v.createdAt?.toISOString() || new Date().toISOString()
        }));

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'admin_phone_location_lookup',
        targetTable: 'users',
        targetId: normalizedPhone,
        afterJson: { matchedUsersCount: matchedUsers.length, matchedListingsCount: matchedListings.length }
      });

      res.json({
        normalizedPhone,
        carrier,
        truthNotice:
          'স্বচ্ছতা ও আইনগত নীতিমালা: টেলিকম টাওয়ার/সিম-জিপিএস লাইভ ট্র্যাকিং সাধারণ ওয়েব অ্যাপের মাধ্যমে অনুমোদিত বা সম্ভব নয়। এই টুলটি নম্বরের অপারেটর প্রিফিক্স, ব্যবহারকারীর সম্মতি-ভিত্তিক প্রোফাইল জেলা, সাইটের প্রকাশিত বিজ্ঞাপন/ডিরেক্টরি তথ্য এবং সেশন রিজিয়ন প্রদর্শন করে।',
        matchedUsers,
        matchedListings,
        recentVisitorSessions
      });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'মোবাইল নম্বর লোকেশন অনুসন্ধান ব্যর্থ হয়েছে।');
    }
  }
);

// Master Super Admin Only: Complete PostgreSQL Export + Dry-Run Validate + Atomic Transactional Restore
app.get('/api/admin/backups', requireAuth, requireMasterRoot, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(backupSnapshots).orderBy(desc(backupSnapshots.createdAt));
    res.json({ backups: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch backups.');
  }
});

function sortJsonDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortJsonDeep);
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      out[k] = sortJsonDeep((val as Record<string, unknown>)[k]);
    }
    return out;
  }
  return val;
}

function canonicalBackupJson(value: unknown): string {
  const jsonRoundTripped = JSON.parse(JSON.stringify(value));
  return JSON.stringify(sortJsonDeep(jsonRoundTripped));
}

async function buildFullDatabaseManifest(actorEmail: string) {
  const [
    allUserRows,
    catRows,
    prodRows,
    adRows,
    rentRows,
    lfRows,
    dirRows,
    bloodRows,
    bloodReqRows,
    seoRows,
    shRows,
    ledRows,
    orderRows,
    abRows,
    kycRows,
    wdRows,
    commRows,
    inqRows,
    savedRows,
    ptxRows,
    refRows,
    uraRows,
    gcRows,
    hpRows,
    adPlaceRows,
    settingsRows,
    mediaMetaRows,
    tutorProfileRows,
    tuitionPostRows,
    tuitionAppRows,
    tutorConsentRows,
    tutorReviewRows,
    tutorPayRows,
    portalMerchantRows,
    portalDealRows,
    portalAiRows,
    portalBdSvcRows,
    portalGuideRows,
    portalSmartToolRows
  ] = await Promise.all([
    getAllUsers(),
    db.select().from(categories),
    db.select().from(digitalProducts),
    db.select().from(classifiedListings),
    db.select().from(rentalListings),
    db.select().from(lostFoundAnnouncements),
    db.select().from(businessDirectory),
    db.select().from(bloodDonors),
    db.select().from(bloodDonationRequests),
    db.select().from(seoConfigs),
    db.select().from(searchHistoryRecords),
    db.select().from(financialLedger),
    db.select().from(orders),
    db.select().from(adBookings),
    db.select().from(advertiserKyc),
    db.select().from(withdrawalRequests),
    db.select().from(commissionRules),
    db.select().from(inquiries),
    db.select().from(savedListings),
    db.select().from(paymentTransactions),
    db.select().from(refundRequests),
    db.select().from(userRoleAssignments),
    db.select().from(guardianConsents),
    db.select().from(homepageSectionsTable),
    db.select().from(adPlacementsTable),
    db.select().from(systemSettingsTable),
    db
      .select({
        id: mediaAssets.id,
        externalId: mediaAssets.externalId,
        uploaderUid: mediaAssets.uploaderUid,
        fileName: mediaAssets.fileName,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        entityType: mediaAssets.entityType,
        entityId: mediaAssets.entityId,
        url: mediaAssets.url,
        createdAt: mediaAssets.createdAt
      })
      .from(mediaAssets),
    db.select().from(tutorProfiles),
    db.select().from(tuitionPosts),
    db.select().from(tuitionApplications),
    db.select().from(tutorGuardianConsents),
    db.select().from(tutorReviews),
    db.select().from(tutorPaymentSubmissions),
    db.select().from(portalDealMerchants),
    db.select().from(portalDeals),
    db.select().from(portalAiTools),
    db.select().from(portalBdServices),
    db.select().from(portalGuides),
    db.select().from(portalSmartToolConfigs)
  ]);

  const counts = {
    users: allUserRows.length,
    categories: catRows.length,
    products: prodRows.length,
    classifiedAds: adRows.length,
    rentals: rentRows.length,
    lostFound: lfRows.length,
    directoryListings: dirRows.length,
    bloodDonors: bloodRows.length,
    bloodDonationRequests: bloodReqRows.length,
    seoConfigs: seoRows.length,
    searchHistory: shRows.length,
    ledgerEntries: ledRows.length,
    orders: orderRows.length,
    adBookings: abRows.length,
    kycDocs: kycRows.length,
    withdrawals: wdRows.length,
    commissionRules: commRows.length,
    inquiries: inqRows.length,
    savedListings: savedRows.length,
    paymentTransactions: ptxRows.length,
    refundRequests: refRows.length,
    userRoleAssignments: uraRows.length,
    guardianConsents: gcRows.length,
    homepageSections: hpRows.length,
    adPlacements: adPlaceRows.length,
    mediaAssets: mediaMetaRows.length,
    tutorProfiles: tutorProfileRows.length,
    tuitionPosts: tuitionPostRows.length,
    tuitionApplications: tuitionAppRows.length,
    tutorGuardianConsents: tutorConsentRows.length,
    tutorReviews: tutorReviewRows.length,
    tutorPaymentSubmissions: tutorPayRows.length,
    portalDealMerchants: portalMerchantRows.length,
    portalDeals: portalDealRows.length,
    portalAiTools: portalAiRows.length,
    portalBdServices: portalBdSvcRows.length,
    portalGuides: portalGuideRows.length,
    portalSmartToolConfigs: portalSmartToolRows.length
  };

  const manifestData = {
    schemaVersion: '3.4.0',
    platform: 'Akhanei (এখানেই) PostgreSQL Enterprise Snapshot + TutorConnect + Business Portals',
    createdAt: new Date().toISOString(),
    createdBy: actorEmail,
    counts,
    data: {
      users: allUserRows,
      categories: catRows,
      products: prodRows,
      classifiedAds: adRows,
      rentals: rentRows,
      lostFound: lfRows,
      directoryListings: dirRows,
      bloodDonors: bloodRows,
      bloodDonationRequests: bloodReqRows,
      seoConfigs: seoRows,
      searchHistory: shRows,
      ledgerEntries: ledRows,
      orders: orderRows,
      adBookings: abRows,
      kycDocs: kycRows,
      withdrawals: wdRows,
      commissionRules: commRows,
      inquiries: inqRows,
      savedListings: savedRows,
      paymentTransactions: ptxRows,
      refundRequests: refRows,
      userRoleAssignments: uraRows,
      guardianConsents: gcRows,
      homepageSections: hpRows,
      adPlacements: adPlaceRows,
      systemSettings: settingsRows.filter(s => s.configKey !== 'session_hmac_secret'),
      mediaAssetsMeta: mediaMetaRows,
      tutorProfiles: tutorProfileRows,
      tuitionPosts: tuitionPostRows,
      tuitionApplications: tuitionAppRows,
      tutorGuardianConsents: tutorConsentRows,
      tutorReviews: tutorReviewRows,
      tutorPaymentSubmissions: tutorPayRows,
      portalDealMerchants: portalMerchantRows,
      portalDeals: portalDealRows,
      portalAiTools: portalAiRows,
      portalBdServices: portalBdSvcRows,
      portalGuides: portalGuideRows,
      portalSmartToolConfigs: portalSmartToolRows
    }
  };

  const jsonStr = canonicalBackupJson(manifestData);
  const sizeBytes = Buffer.byteLength(jsonStr, 'utf8');
  const checksumSha256 = createHash('sha256').update(jsonStr).digest('hex');
  return { manifestData, sizeBytes, checksumSha256 };
}

app.post('/api/admin/backups', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const { manifestData, sizeBytes, checksumSha256 } = await buildFullDatabaseManifest(req.dbUser!.email);
    const extId = `bak_${Date.now()}`;
    const filename = `akhanei_pg_full_backup_${new Date().toISOString().slice(0, 10)}_${extId.slice(-5)}.json`;

    const [created] = await db
      .insert(backupSnapshots)
      .values({
        externalId: extId,
        filename,
        sizeBytes,
        itemCounts: manifestData.counts,
        checksumSha256,
        manifestData: manifestData as unknown as Record<string, unknown>,
        createdBy: req.dbUser!.email
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'backup_created',
      targetTable: 'backup_snapshots',
      targetId: extId,
      afterJson: { filename, sizeBytes, checksumSha256 }
    });

    res.status(201).json({ backup: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create PostgreSQL backup snapshot.');
  }
});

app.post('/api/master-root/backups/:externalId/validate', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const [bak] = await db.select().from(backupSnapshots).where(eq(backupSnapshots.externalId, extId)).limit(1);
    if (!bak) return res.status(404).json({ error: 'ব্যাকআপ স্ন্যাপশট পাওয়া যায়নি।' });

    const manifest = (bak.manifestData || {}) as Record<string, unknown>;
    const canonicalSha = createHash('sha256').update(canonicalBackupJson(manifest)).digest('hex');
    const legacySha = createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
    const checksumValid = canonicalSha === bak.checksumSha256 || legacySha === bak.checksumSha256;
    const schemaVersion = String(manifest.schemaVersion || '3.0.0-legacy');
    const dataObj = (manifest.data || {}) as Record<string, unknown>;
    const warnings: string[] = [];
    if (!checksumValid) warnings.push('SHA-256 চেকসাম অমিল পাওয়া গেছে।');
    if (schemaVersion !== '3.4.0' && schemaVersion !== '3.2.0') warnings.push(`পূর্ববর্তী ভার্সন (${schemaVersion}) — আংশিক টেবিল পুনরুদ্ধার হতে পারে।`);
    if (!Array.isArray(dataObj.orders)) warnings.push('অর্ডার টেবিল এই স্ন্যাপশটে অনুপস্থিত।');

    res.json({
      validation: {
        valid: checksumValid && typeof dataObj === 'object',
        schemaVersion,
        checksumValid,
        filename: bak.filename,
        counts: bak.itemCounts,
        warnings
      }
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to validate backup snapshot.');
  }
});

app.post('/api/master-root/backups/:externalId/restore', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    if (req.body?.confirm !== true) {
      return res.status(400).json({ error: 'রিস্টোর নিশ্চিত করতে confirm: true প্রদান আবশ্যক।' });
    }
    const [bak] = await db.select().from(backupSnapshots).where(eq(backupSnapshots.externalId, extId)).limit(1);
    if (!bak) return res.status(404).json({ error: 'ব্যাকআপ স্ন্যাপশট পাওয়া যায়নি।' });

    const manifest = (bak.manifestData || {}) as Record<string, unknown>;
    const canonicalSha = createHash('sha256').update(canonicalBackupJson(manifest)).digest('hex');
    const legacySha = createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
    if (canonicalSha !== bak.checksumSha256 && legacySha !== bak.checksumSha256) {
      return res.status(400).json({ error: 'চেকসাম যাচাই ব্যর্থ: ক্ষতিগ্রস্ত ব্যাকআপ ফাইল রিস্টোর করা যাবে না।' });
    }

    // Create automatic Pre-Restore Safety Snapshot BEFORE transactional restore
    const preSnap = await buildFullDatabaseManifest(req.dbUser!.email);
    const preId = `bak_prerestore_${Date.now()}`;
    await db.insert(backupSnapshots).values({
      externalId: preId,
      filename: `pre_restore_safety_${new Date().toISOString().slice(0, 10)}_${preId.slice(-5)}.json`,
      sizeBytes: preSnap.sizeBytes,
      itemCounts: preSnap.manifestData.counts,
      checksumSha256: preSnap.checksumSha256,
      manifestData: preSnap.manifestData as unknown as Record<string, unknown>,
      createdBy: req.dbUser!.email
    });

    const dataObj = (manifest.data || {}) as Record<string, Record<string, unknown>[]>;

    await db.transaction(async tx => {
      if (Array.isArray(dataObj.categories) && dataObj.categories.length > 0) {
        for (const c of dataObj.categories) {
          await tx
            .insert(categories)
            .values({
              slug: String(c.slug),
              parentSlug: c.parentSlug ? String(c.parentSlug) : null,
              listingType: String(c.listingType),
              nameBn: String(c.nameBn),
              nameEn: String(c.nameEn),
              iconName: String(c.iconName || 'Sparkles'),
              imageUrl: c.imageUrl ? String(c.imageUrl) : null,
              sortOrder: Number(c.sortOrder || 0),
              isActive: c.isActive !== false,
              customFields: Array.isArray(c.customFields) ? c.customFields.map(String) : [],
              pricingMethods: Array.isArray(c.pricingMethods) ? c.pricingMethods.map(String) : []
            })
            .onConflictDoUpdate({
              target: categories.slug,
              set: {
                nameBn: String(c.nameBn),
                nameEn: String(c.nameEn),
                isActive: c.isActive !== false,
                sortOrder: Number(c.sortOrder || 0)
              }
            });
        }
      }

      if (Array.isArray(dataObj.seoConfigs) && dataObj.seoConfigs.length > 0) {
        for (const s of dataObj.seoConfigs) {
          await tx
            .insert(seoConfigs)
            .values({
              pageKey: String(s.pageKey),
              seoTitle: String(s.seoTitle),
              metaDescription: String(s.metaDescription || ''),
              focusKeyword: String(s.focusKeyword || ''),
              canonicalUrl: String(s.canonicalUrl || SITE_ORIGIN),
              ogImage: String(s.ogImage || '/assets/aistudio/akhanei_e0b8ec04.png'),
              robotsDirective: String(s.robotsDirective || 'index, follow'),
              socialShareText: s.socialShareText ? String(s.socialShareText) : null
            })
            .onConflictDoUpdate({
              target: seoConfigs.pageKey,
              set: {
                seoTitle: String(s.seoTitle),
                metaDescription: String(s.metaDescription || ''),
                updatedAt: new Date()
              }
            });
        }
      }

      if (Array.isArray(dataObj.homepageSections) && dataObj.homepageSections.length > 0) {
        for (const sec of dataObj.homepageSections) {
          await tx
            .insert(homepageSectionsTable)
            .values({
              externalId: String(sec.externalId || sec.id),
              sectionKey: String(sec.sectionKey),
              title: String(sec.title),
              isEnabled: Boolean(sec.isEnabled),
              sortOrder: Number(sec.sortOrder || sec.order || 0),
              description: String(sec.description || '')
            })
            .onConflictDoUpdate({
              target: homepageSectionsTable.sectionKey,
              set: {
                isEnabled: Boolean(sec.isEnabled),
                title: String(sec.title),
                updatedAt: new Date()
              }
            });
        }
      }

      if (Array.isArray(dataObj.systemSettings) && dataObj.systemSettings.length > 0) {
        for (const st of dataObj.systemSettings) {
          if (st.configKey && st.payload) {
            await tx
              .insert(systemSettingsTable)
              .values({
                configKey: String(st.configKey),
                payload: st.payload as Record<string, unknown>
              })
              .onConflictDoUpdate({
                target: systemSettingsTable.configKey,
                set: {
                  payload: st.payload as Record<string, unknown>,
                  updatedAt: new Date()
                }
              });
          }
        }
      }

      if (Array.isArray(dataObj.commissionRules) && dataObj.commissionRules.length > 0) {
        for (const cr of dataObj.commissionRules) {
          await tx
            .insert(commissionRules)
            .values({
              externalId: String(cr.externalId),
              scope: String(cr.scope),
              targetId: cr.targetId ? String(cr.targetId) : null,
              targetName: String(cr.targetName),
              ratePercent: Number(cr.ratePercent),
              effectiveFrom: String(cr.effectiveFrom),
              notes: String(cr.notes || ''),
              isActive: Boolean(cr.isActive)
            })
            .onConflictDoUpdate({
              target: commissionRules.externalId,
              set: { ratePercent: Number(cr.ratePercent), isActive: Boolean(cr.isActive) }
            });
        }
      }
    });

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'backup_restored',
      targetTable: 'backup_snapshots',
      targetId: extId,
      afterJson: { preRestoreSnapshotId: preId, restoredFilename: bak.filename }
    });

    res.json({ restored: true, preRestoreSnapshotId: preId, filename: bak.filename });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to restore from PostgreSQL backup snapshot.');
  }
});

// ---------------------------------------------------------------------------
// 10. SERVER-SIDE SOCIAL SHARE OG/TWITTER META INJECTION + VITE / PROD SPA
// ---------------------------------------------------------------------------

function escapeHtmlAttr(val: string): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

app.get('/api/og-thumbnail', async (req: Request, res: Response) => {
  try {
    const rawSrc = typeof req.query.src === 'string' ? req.query.src : undefined;
    const publicDir = path.join(__dirname, 'public');
    const jpgBuf = await generateFramedOgThumbnail(rawSrc, publicDir);
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(jpgBuf);
  } catch (err) {
    console.error('OG thumbnail error:', err);
    res.redirect('/assets/aistudio/akhanei_e0b8ec04.png');
  }
});

function toOgThumbUrl(req: Request, urlPath?: string | null): string {
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = req.get('host') || 'akhanei.com';
  const origin = `${protoHeader}://${host}`;
  const raw = (urlPath || '/assets/aistudio/akhanei_e0b8ec04.png').trim();
  const normalized = /^https?:\/\//i.test(raw)
    ? raw
    : raw.startsWith('data:')
    ? '/assets/aistudio/akhanei_e0b8ec04.png'
    : raw.startsWith('/')
    ? raw
    : `/${raw}`;
  return `${origin}/api/og-thumbnail?src=${encodeURIComponent(normalized)}`;
}

interface ResolvedShareMeta {
  title: string;
  description: string;
  image: string;
  url: string;
  canonicalUrl: string;
  hreflangBasePath?: string | null;
}

async function resolveShareMeta(req: Request): Promise<ResolvedShareMeta> {
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = req.get('host') || 'akhanei.com';
  const origin = `${protoHeader}://${host}`;
  const rawPathname = req.path.replace(/\/+$/, '') || '/';
  const lowerRaw = rawPathname.toLowerCase();
  const localePrefix =
    lowerRaw === '/en' || lowerRaw.startsWith('/en/')
      ? 'en'
      : lowerRaw === '/bn' || lowerRaw.startsWith('/bn/')
      ? 'bn'
      : null;
  const pathname = localePrefix ? rawPathname.slice(3) || '/' : rawPathname;
  const parts = pathname.split('/').filter(Boolean);
  const normalizedSegment = pathname === '/' ? '/' : `${pathname}/`;
  const canonicalDefaultUrl = localePrefix
    ? `${origin}/${localePrefix}${normalizedSegment === '/' ? '/' : normalizedSegment}`
    : `${origin}${normalizedSegment}`;

  const fallback: ResolvedShareMeta =
    localePrefix === 'en'
      ? {
          title: 'Akhanei.Com — Your Everyday Digital Destination | Smart Tools & Marketplace',
          description:
            'Free smart tools, Bangladesh financial calculators, PDF & image utilities, deals, AI directory, and 64-district marketplace.',
          image: toOgThumbUrl(req, '/assets/aistudio/akhanei_e0b8ec04.png'),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: canonicalDefaultUrl,
          hreflangBasePath: normalizedSegment
        }
      : {
          title: 'এখানেই (Akhanei.Com) — আপনার প্রতিদিনের ডিজিটাল ঠিকানা | স্মার্ট টুলস ও মার্কেটপ্লেস',
          description:
            'স্মার্ট টুলস, আর্থিক ক্যালকুলেটর, ডিলস, এআই ডিরেক্টরি, ৬৪ জেলার ফ্রি বিজ্ঞাপন বাজার, পুরাতন ও নতুন পণ্য, রক্তদাতা ডিরেক্টরি ও বিজ্ঞাপন প্ল্যাটফর্ম।',
          image: toOgThumbUrl(req, '/assets/aistudio/akhanei_e0b8ec04.png'),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: canonicalDefaultUrl,
          hreflangBasePath: normalizedSegment
        };

  try {
    const qProduct = typeof req.query.product === 'string' ? req.query.product.trim() : '';
    const qBiz = typeof req.query.business === 'string' ? req.query.business.trim() : '';
    const lastPart = (parts[parts.length - 1] || '').toLowerCase();
    const isClassifiedSlug =
      pathname.startsWith('/classifieds/') &&
      parts.length >= 2 &&
      !['new-products', 'used-products', 'rentals'].includes(lastPart);
    const isLostFoundSlug =
      pathname.startsWith('/lost-found/') &&
      Boolean(parts[1]) &&
      !['lost', 'found', 'recovered'].includes(parts[1].toLowerCase());
    const isDealSlug = pathname.startsWith('/deals/') && Boolean(parts[1]);
    const isAiToolSlug = pathname.startsWith('/ai-tools/') && Boolean(parts[1]);
    const isBdServiceSlug = pathname.startsWith('/bd-services/') && Boolean(parts[1]);
    const isGuideSlug = pathname.startsWith('/guides/') && Boolean(parts[1]);
    const isEduJobSlug = pathname.startsWith('/education-jobs/') && Boolean(parts[1]);
    const needsDbLookup =
      Boolean(qProduct) ||
      (pathname.startsWith('/directory') && Boolean(qBiz)) ||
      (pathname.startsWith('/classifieds/rentals/') && Boolean(parts[2])) ||
      (pathname.startsWith('/rentals/') && Boolean(parts[1])) ||
      isClassifiedSlug ||
      isLostFoundSlug ||
      isDealSlug ||
      isAiToolSlug ||
      isBdServiceSlug ||
      isGuideSlug ||
      isEduJobSlug;

    if (!needsDbLookup) {
      if (pathname.startsWith('/tutorconnect')) {
        return {
          title:
            localePrefix === 'en'
              ? 'TutorConnect — Find & Hire Tutors | Akhanei.Com'
              : 'টিউটর দিচ্ছি / টিউটর নিচ্ছি | Akhanei.Com',
          description:
            localePrefix === 'en'
              ? 'Find verified tutors or post tuition jobs anywhere in Bangladesh with Akhanei.Com TutorConnect.'
              : 'বাংলাদেশের যেকোনো স্থান থেকে আপনার প্রয়োজন অনুযায়ী অভিজ্ঞ টিউটর খুঁজুন, টিউশন পোস্ট করুন এবং সহজেই উপযুক্ত শিক্ষক নির্বাচন করুন।',
          image: toOgThumbUrl(req, '/assets/images/tutor_hero_study_1795713075291.jpg'),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: `${origin}${pathname}`,
          hreflangBasePath: null
        };
      }
      const portalTitlesEn: Record<string, string> = {
        '/tools': 'Free Smart Tools (Image, PDF, QR & Currency) | Akhanei.Com',
        '/calculators': 'Bangladesh VAT, Tax, Remittance & EMI Calculators | Akhanei.Com',
        '/deals': 'Deals & Price Comparison Hub | Akhanei.Com',
        '/ai-tools': 'AI Tools & Productivity Directory | Akhanei.Com',
        '/bd-services': 'Bangladesh Digital Services Guide | Akhanei.Com',
        '/guides': 'Evergreen Knowledge Guides | Akhanei.Com',
        '/education-jobs': 'Weekly Education News & Teaching Job Circulars (10+10) | Akhanei.Com',
        '/marketplace': 'Digital Marketplace & Official Store | Akhanei.Com',
        '/classifieds': 'Used & New Products Classifieds (64 Districts BD) | Akhanei.Com',
        '/classifieds/new-products': 'New Product Classifieds (64 Districts BD) | Akhanei.Com',
        '/classifieds/used-products': 'Used Products & Classifieds Bangladesh | Akhanei.Com',
        '/classifieds/rentals': 'Rentals Bangladesh — Homes, Vehicles, Equipment & Digital | Akhanei.Com',
        '/rentals': 'Rentals Bangladesh — Homes, Vehicles, Equipment & Digital | Akhanei.Com',
        '/lost-found': 'Lost & Found Public Notices Bangladesh | Akhanei.Com',
        '/directory': 'Verified Bangladesh Business Directory | Akhanei.Com',
        '/blood-donors': 'Emergency Blood Donor Directory (64 Districts BD) | Akhanei.Com',
        '/advertise': 'Self-Service Advertising & KYC Slots | Akhanei.Com',
        '/affiliate': 'Affiliate & Reseller Partner Program | Akhanei.Com',
        '/about': 'About Akhanei.Com',
        '/contact': 'Contact Akhanei.Com',
        '/privacy-policy': 'Privacy Policy | Akhanei.Com',
        '/terms': 'Terms of Service | Akhanei.Com',
        '/disclaimer': 'Disclaimer | Akhanei.Com',
        '/affiliate-disclosure': 'Affiliate Disclosure | Akhanei.Com',
        '/new': 'Brand New Products & Official Store | Akhanei.Com',
        '/used': 'Used & Pre-Owned Products Marketplace | Akhanei.Com',
        '/buy': 'Buy Hub — Verified Listings & Tools | Akhanei.Com',
        '/sell': 'Sell Hub — Free Classifieds & Vendor Store | Akhanei.Com'
      };
      const portalTitlesBn: Record<string, string> = {
        '/tools': 'ফ্রি স্মার্ট টুলস (ইমেজ, পিডিএফ, QR ও কারেন্সি) | Akhanei.Com',
        '/calculators': 'বাংলাদেশ ভ্যাট, ট্যাক্স, রেমিট্যান্স ও লোন EMI ক্যালকুলেটর | Akhanei.Com',
        '/deals': 'ডিলস ও প্রাইস কম্পারিজন হাব | Akhanei.Com',
        '/ai-tools': 'সেরা এআই টুলস ডিরেক্টরি | Akhanei.Com',
        '/bd-services': 'বাংলাদেশ ডিজিটাল সেবা গাইড | Akhanei.Com',
        '/guides': 'ব্যবহারিক নলেজ গাইড | Akhanei.Com',
        '/education-jobs': 'সাপ্তাহিক শিক্ষা খবর ও শিক্ষা রিলেটেড চাকরির বিজ্ঞাপন (১০+১০) | Akhanei.Com',
        '/marketplace': 'ডিজিটাল মার্কেটপ্লেস ও ড্রপশিপিং স্টোর | এখানেই (Akhanei)',
        '/classifieds': 'নতুন ও ব্যবহৃত পণ্যের ফ্রি বিজ্ঞাপন (৬৪ জেলা) | এখানেই (Akhanei)',
        '/classifieds/new-products': 'নতুন পণ্য বিজ্ঞাপন বাজার (৬৪ জেলা) | এখানেই (Akhanei)',
        '/classifieds/used-products': 'ব্যবহৃত ও পুরাতন পণ্য বিক্রয় (Used Products BD) | এখানেই (Akhanei)',
        '/classifieds/rentals': 'ভাড়া হবে — রুম, ফ্ল্যাট, জমি, গাড়ি, সামিয়ানা, ক্যামেরা ও ওয়েবসাইট ভাড়া | এখানেই',
        '/rentals': 'ভাড়া হবে — রুম, ফ্ল্যাট, জমি, গাড়ি, সামিয়ানা, ক্যামেরা ও ওয়েবসাইট ভাড়া | এখানেই',
        '/lost-found': 'হারানো ও প্রাপ্তি সংবাদ (Lost & Found BD) | এখানেই (Akhanei)',
        '/directory': 'যাচাইকৃত ব্যবসা ডিরেক্টরি (Business Directory BD) | এখানেই (Akhanei)',
        '/blood-donors': 'জরুরি রক্তদাতা ডিরেক্টরি (৬৪ জেলা) | এখানেই (Akhanei)',
        '/advertise': 'বিজ্ঞাপন দিন (সেলফ-সার্ভিস স্লট বুকিং) | এখানেই (Akhanei)',
        '/affiliate': 'অ্যাফিলিয়েট ও রিসেলার প্রোগ্রাম | এখানেই (Akhanei)',
        '/about': 'আমাদের সম্পর্কে | Akhanei.Com',
        '/contact': 'যোগাযোগ করুন | Akhanei.Com',
        '/privacy-policy': 'গোপনীয়তা নীতি | Akhanei.Com',
        '/terms': 'ব্যবহারের শর্তাবলী | Akhanei.Com',
        '/disclaimer': 'দায়মুক্তি | Akhanei.Com',
        '/affiliate-disclosure': 'অ্যাফিলিয়েট ডিসক্লোজার | Akhanei.Com',
        '/new': 'নতুন পণ্য ও ব্র্যান্ড স্টোর — এখানেই (Akhanei)',
        '/used': 'পুরাতন ও ব্যবহৃত পণ্যের বাজার — এখানেই (Akhanei)',
        '/buy': 'ক্রয় হাব — আপনার যা প্রয়োজন সব কিনুন | এখানেই (Akhanei)',
        '/sell': 'বিক্রয় হাব — ফ্রি বিজ্ঞাপন ও ভেন্ডর স্টোর | এখানেই (Akhanei)'
      };
      const baseSegment = `/${parts[0] || ''}`.toLowerCase();
      const fullSegment = pathname.toLowerCase();
      if ((baseSegment === '/tools' || baseSegment === '/calculators') && parts[1]) {
        const matchedTool = findToolBySlug(decodeURIComponent(parts[1]));
        if (matchedTool) {
          const toolSegment = `/${matchedTool.view}/${matchedTool.slug}/`;
          return {
            ...fallback,
            title: localePrefix === 'en' ? matchedTool.seoTitleEn : matchedTool.seoTitleBn,
            description: localePrefix === 'en' ? matchedTool.seoDescEn : matchedTool.seoDescBn,
            canonicalUrl: localePrefix
              ? `${origin}/${localePrefix}${toolSegment}`
              : `${origin}${toolSegment}`,
            hreflangBasePath: toolSegment
          };
        }
      }
      if (localePrefix === 'en') {
        const matchedEn = portalTitlesEn[fullSegment] || portalTitlesEn[baseSegment];
        if (matchedEn) return { ...fallback, title: matchedEn };
      }
      const matchedBn = portalTitlesBn[fullSegment] || portalTitlesBn[baseSegment];
      if (matchedBn) {
        return { ...fallback, title: matchedBn };
      }
      return fallback;
    }

    await ensureDatabaseSeeded();

    // 1. ?product=<slug|externalId>
    if (qProduct) {
      const [prod] = await db
        .select()
        .from(digitalProducts)
        .where(
          and(
            eq(digitalProducts.status, 'approved'),
            or(eq(digitalProducts.slug, qProduct), eq(digitalProducts.externalId, qProduct))
          )
        )
        .limit(1);
      if (prod) {
        const prodCanonical = `${origin}/marketplace/?product=${encodeURIComponent(prod.slug || prod.externalId)}`;
        return {
          title: localePrefix === 'en' ? `${prod.title} — Akhanei.Com` : `${prod.title} — এখানেই (Akhanei)`,
          description: prod.description.slice(0, 220),
          image: toOgThumbUrl(req, prod.coverImage),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: prodCanonical,
          hreflangBasePath: null
        };
      }
    }

    // 2. /classifieds/rentals/:slug or /rentals/:slug
    if ((pathname.startsWith('/classifieds/rentals/') && parts[2]) || (pathname.startsWith('/rentals/') && parts[1])) {
      const slug = decodeURIComponent(pathname.startsWith('/classifieds/rentals/') ? parts[2] : parts[1]);
      const [rent] = await db
        .select()
        .from(rentalListings)
        .where(
          and(
            eq(rentalListings.status, 'approved'),
            eq(rentalListings.isPublished, true),
            or(eq(rentalListings.slug, slug), eq(rentalListings.externalId, slug))
          )
        )
        .limit(1);
      if (rent) {
        const seg = `/classifieds/rentals/${encodeURIComponent(rent.slug || rent.externalId)}/`;
        return {
          title:
            localePrefix === 'en'
              ? `${rent.title} — For Rent (${rent.district}) | Akhanei.Com`
              : `${rent.title} — ভাড়া হবে | এখানেই (Akhanei)`,
          description: rent.description.slice(0, 220),
          image: toOgThumbUrl(req, rent.images?.[0]),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
          hreflangBasePath: seg
        };
      }
    }

    // 3. /classifieds/(new-products|used-products)/:slug or /classifieds/:slug
    if (pathname.startsWith('/classifieds/') && parts.length >= 2) {
      const candidateSlug = decodeURIComponent(parts[parts.length - 1]);
      if (!['new-products', 'used-products', 'rentals'].includes(candidateSlug.toLowerCase())) {
        const [ad] = await db
          .select()
          .from(classifiedListings)
          .where(
            and(
              eq(classifiedListings.status, 'approved'),
              eq(classifiedListings.isPublished, true),
              or(eq(classifiedListings.slug, candidateSlug), eq(classifiedListings.externalId, candidateSlug))
            )
          )
          .limit(1);
        if (ad) {
          const prefix = ad.listingType === 'NEW_PRODUCT' ? 'new-products' : 'used-products';
          const seg = `/classifieds/${prefix}/${encodeURIComponent(ad.slug || ad.externalId)}/`;
          return {
            title:
              localePrefix === 'en'
                ? `${ad.title} — ৳${Math.round(ad.pricePaisa / 100).toLocaleString()} | Akhanei.Com`
                : `${ad.title} — এখানেই (Akhanei)`,
            description: ad.description.slice(0, 220),
            image: toOgThumbUrl(req, ad.images?.[0]),
            url: `${origin}${req.originalUrl}`,
            canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
            hreflangBasePath: seg
          };
        }
      }
    }

    // 4. /lost-found/:slug
    if (pathname.startsWith('/lost-found/') && parts[1]) {
      const slug = decodeURIComponent(parts[1]);
      if (!['lost', 'found', 'recovered'].includes(slug.toLowerCase())) {
        const [lf] = await db
          .select()
          .from(lostFoundAnnouncements)
          .where(or(eq(lostFoundAnnouncements.slug, slug), eq(lostFoundAnnouncements.externalId, slug)))
          .limit(1);
        if (lf && ['approved', 'published', 'recovery_completed', 'returned_to_owner'].includes(lf.status)) {
          const seg = `/lost-found/${encodeURIComponent(lf.slug || lf.externalId)}/`;
          return {
            title:
              localePrefix === 'en'
                ? `${lf.title} — Lost & Found | Akhanei.Com`
                : `${lf.title} — হারানো ও প্রাপ্তি | এখানেই (Akhanei)`,
            description: lf.description.slice(0, 220),
            image: toOgThumbUrl(req, lf.blurSensitiveImages ? null : lf.images?.[0]),
            url: `${origin}${req.originalUrl}`,
            canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
            hreflangBasePath: seg
          };
        }
      }
    }

    // 5. /directory/?business=<id>
    if (pathname.startsWith('/directory') && qBiz) {
      const [biz] = await db
        .select()
        .from(businessDirectory)
        .where(eq(businessDirectory.externalId, qBiz))
        .limit(1);
      if (biz) {
        return {
          title:
            localePrefix === 'en'
              ? `${biz.businessName} — ${biz.category} | Akhanei.Com`
              : `${biz.businessName} — ${biz.category} | এখানেই (Akhanei)`,
          description: biz.description.slice(0, 220),
          image: toOgThumbUrl(req, biz.logoUrl),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: `${origin}/directory/?business=${encodeURIComponent(biz.externalId)}`,
          hreflangBasePath: null
        };
      }
    }

    // 6. /deals/:slug
    if (pathname.startsWith('/deals/') && parts[1]) {
      const dealSlug = decodeURIComponent(parts[1]);
      const [dealRow] = await db
        .select()
        .from(portalDeals)
        .where(and(eq(portalDeals.isPublished, true), or(eq(portalDeals.slug, dealSlug), eq(portalDeals.externalId, dealSlug))))
        .limit(1);
      if (dealRow) {
        const dealTitle = localePrefix === 'en' ? dealRow.titleEn : dealRow.titleBn;
        const dealDesc = localePrefix === 'en' ? dealRow.descriptionEn : dealRow.descriptionBn;
        const seg = `/deals/${encodeURIComponent(dealRow.slug)}/`;
        return {
          title: `${dealTitle} | Akhanei.Com`,
          description: dealDesc.slice(0, 220),
          image: toOgThumbUrl(req, dealRow.imageUrl),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
          hreflangBasePath: seg
        };
      }
    }

    // 7. /ai-tools/:slug
    if (pathname.startsWith('/ai-tools/') && parts[1]) {
      const toolSlug = decodeURIComponent(parts[1]);
      const [aiRow] = await db
        .select()
        .from(portalAiTools)
        .where(and(eq(portalAiTools.isPublished, true), or(eq(portalAiTools.slug, toolSlug), eq(portalAiTools.externalId, toolSlug))))
        .limit(1);
      if (aiRow) {
        const aiName = localePrefix === 'en' ? aiRow.nameEn : aiRow.nameBn;
        const aiDesc = localePrefix === 'en' ? aiRow.descriptionEn : aiRow.descriptionBn;
        const seg = `/ai-tools/${encodeURIComponent(aiRow.slug)}/`;
        return {
          title: `${aiName} — ${localePrefix === 'en' ? 'AI Tool Guide' : 'এআই টুল গাইড'} | Akhanei.Com`,
          description: aiDesc.slice(0, 220),
          image: toOgThumbUrl(req, aiRow.logoUrl),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
          hreflangBasePath: seg
        };
      }
    }

    // 8. /bd-services/:slug
    if (pathname.startsWith('/bd-services/') && parts[1]) {
      const svcSlug = decodeURIComponent(parts[1]);
      const [svcRow] = await db
        .select()
        .from(portalBdServices)
        .where(and(eq(portalBdServices.isPublished, true), or(eq(portalBdServices.slug, svcSlug), eq(portalBdServices.externalId, svcSlug))))
        .limit(1);
      if (svcRow) {
        const svcTitle = localePrefix === 'en' ? svcRow.titleEn : svcRow.titleBn;
        const svcDesc = localePrefix === 'en' ? svcRow.summaryEn : svcRow.summaryBn;
        const seg = `/bd-services/${encodeURIComponent(svcRow.slug)}/`;
        return {
          title: `${svcTitle} | Akhanei.Com`,
          description: svcDesc.slice(0, 220),
          image: toOgThumbUrl(req, svcRow.imageUrl),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
          hreflangBasePath: seg
        };
      }
    }

    // 9. /guides/:slug
    if (pathname.startsWith('/guides/') && parts[1]) {
      const gSlug = decodeURIComponent(parts[1]);
      const [guideRow] = await db
        .select()
        .from(portalGuides)
        .where(and(eq(portalGuides.isPublished, true), or(eq(portalGuides.slug, gSlug), eq(portalGuides.externalId, gSlug))))
        .limit(1);
      if (guideRow) {
        const gTitle = localePrefix === 'en' ? guideRow.titleEn : guideRow.titleBn;
        const gDesc = localePrefix === 'en' ? guideRow.excerptEn : guideRow.excerptBn;
        const seg = `/guides/${encodeURIComponent(guideRow.slug)}/`;
        return {
          title: `${gTitle} | Akhanei.Com`,
          description: gDesc.slice(0, 220),
          image: toOgThumbUrl(req, guideRow.coverImage),
          url: `${origin}${req.originalUrl}`,
          canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
          hreflangBasePath: seg
        };
      }
    }

    // 10. /education-jobs/ & /education-jobs/:slug
    if (pathname.startsWith('/education-jobs')) {
      const slug = parts[1] ? decodeURIComponent(parts[1]) : '';
      if (slug) {
        const [ejRow] = await db
          .select()
          .from(educationJobPosts)
          .where(and(eq(educationJobPosts.isPublished, true), or(eq(educationJobPosts.slug, slug), eq(educationJobPosts.externalId, slug))))
          .limit(1);
        if (ejRow) {
          const title = localePrefix === 'en' ? ejRow.titleEn : ejRow.titleBn;
          const descText = localePrefix === 'en' ? ejRow.summaryEn : ejRow.summaryBn;
          const seg = `/education-jobs/${encodeURIComponent(ejRow.slug)}/`;
          return {
            title: `${title} | Akhanei.Com`,
            description: descText.slice(0, 220),
            image: toOgThumbUrl(req, ejRow.imageUrl),
            url: `${origin}${req.originalUrl}`,
            canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
            hreflangBasePath: seg
          };
        }
      }
      const seg = '/education-jobs/';
      return {
        title:
          localePrefix === 'en'
            ? 'Weekly Education News & Teaching Job Circulars — Akhanei.Com'
            : 'সাপ্তাহিক শিক্ষা খবর ও শিক্ষা চাকরির বিজ্ঞাপন — Akhanei.Com',
        description:
          localePrefix === 'en'
            ? '10 curated Education News + 10 Education Job Circulars updated automatically every Friday at 6:00 AM Bangladesh Time.'
            : 'প্রতি শুক্রবার সকাল ৬টায় স্বয়ংক্রিয়ভাবে প্রকাশিত ১০টি গুরুত্বপূর্ণ শিক্ষা খবর ও ১০টি শিক্ষা চাকরির বিজ্ঞাপন।',
        image: toOgThumbUrl(req, '/assets/images/bcs_books_stack_1794989749869.jpg'),
        url: `${origin}${req.originalUrl}`,
        canonicalUrl: localePrefix ? `${origin}/${localePrefix}${seg}` : `${origin}${seg}`,
        hreflangBasePath: seg
      };
    }
  } catch (err) {
    console.warn('OG meta resolution fallback:', err);
  }

  return fallback;
}

function injectOgMeta(
  html: string,
  meta: ResolvedShareMeta,
  options?: { isPrivate?: boolean; locale?: 'bn' | 'en'; gscToken?: string }
): string {
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeImg = escapeHtmlAttr(meta.image);
  const safeUrl = escapeHtmlAttr(meta.canonicalUrl || meta.url);
  const isEn = options?.locale === 'en';

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${safeImg}" />`)
    .replace(/<meta\s+property="og:image:width"[^>]*>/i, `<meta property="og:image:width" content="${OG_WIDTH}" />`)
    .replace(/<meta\s+property="og:image:height"[^>]*>/i, `<meta property="og:image:height" content="${OG_HEIGHT}" />`);

  if (isEn) {
    out = out.replace(/<html\s+lang="bn"/i, '<html lang="en"');
  }

  const extraTagsList = [
    `<meta name="robots" content="${options?.isPrivate ? 'noindex, nofollow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${safeUrl}" />`,
    `<meta property="og:site_name" content="Akhanei.Com" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
    `<meta property="og:locale" content="${isEn ? 'en_US' : 'bn_BD'}" />`,
    `<meta property="og:locale:alternate" content="${isEn ? 'bn_BD' : 'en_US'}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:alt" content="${safeTitle}" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeImg}" />`,
    `<meta name="twitter:image:alt" content="${safeTitle}" />`
  ];

  if (!options?.isPrivate && meta.hreflangBasePath) {
    const suffix = meta.hreflangBasePath === '/' ? '/' : meta.hreflangBasePath;
    let originBase = SITE_ORIGIN;
    try {
      originBase = new URL(meta.canonicalUrl || meta.url).origin;
    } catch {
      originBase = SITE_ORIGIN;
    }
    const bnHref = escapeHtmlAttr(`${originBase}/bn${suffix}`);
    const enHref = escapeHtmlAttr(`${originBase}/en${suffix}`);
    const defaultHref = escapeHtmlAttr(`${originBase}${meta.hreflangBasePath}`);
    extraTagsList.push(
      `<link rel="alternate" hreflang="bn" href="${bnHref}" />`,
      `<link rel="alternate" hreflang="en" href="${enHref}" />`,
      `<link rel="alternate" hreflang="x-default" href="${defaultHref}" />`
    );
  }

  if (options?.gscToken) {
    extraTagsList.push(`<meta name="google-site-verification" content="${escapeHtmlAttr(options.gscToken)}" />`);
  }

  if (!options?.isPrivate && !out.includes('application/ld+json')) {
    const baseLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'Akhanei.Com',
          alternateName: 'এখানেই',
          url: SITE_ORIGIN,
          logo: `${SITE_ORIGIN}/assets/aistudio/akhanei_Logooo_446caf17.png`
        },
        {
          '@type': 'WebSite',
          name: 'Akhanei.Com',
          url: SITE_ORIGIN,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_ORIGIN}/marketplace/?q={search_term_string}`,
            'query-input': 'required name=search_term_string'
          }
        }
      ]
    }).replace(/</g, '\\u003c');
    extraTagsList.push(`<script id="akhanei-ssr-jsonld" type="application/ld+json">${baseLd}</script>`);
  }

  if (out.includes('</head>')) {
    out = out.replace('</head>', `    ${extraTagsList.join('\n    ')}\n  </head>`);
  }
  return out;
}

function shouldEmitNoIndexHeader(reqPath: string): boolean {
  const rawLower = reqPath.toLowerCase();
  const stripped =
    rawLower === '/bn' || rawLower === '/en'
      ? '/'
      : rawLower.startsWith('/bn/') || rawLower.startsWith('/en/')
      ? rawLower.slice(3)
      : rawLower;
  return (
    stripped.startsWith('/admin') ||
    stripped.startsWith('/master-root') ||
    stripped.startsWith('/dashboard') ||
    stripped.startsWith('/vendor') ||
    stripped.startsWith('/login') ||
    stripped.startsWith('/register') ||
    stripped.startsWith('/signup') ||
    stripped.startsWith('/staff-login') ||
    stripped.startsWith('/authorization') ||
    stripped.startsWith('/tutorconnect/dashboard')
  );
}

let gscTokenCache: { value: string; expiresAt: number } | null = null;

async function resolvePublicGscToken(): Promise<string> {
  const envToken = String(process.env.VITE_GSC_VERIFICATION_CODE || '').trim();
  if (envToken) return envToken;
  if (gscTokenCache && Date.now() < gscTokenCache.expiresAt) {
    return gscTokenCache.value;
  }
  try {
    const rows = await db
      .select()
      .from(systemSettingsTable)
      .where(eq(systemSettingsTable.configKey, 'primary_settings'))
      .limit(1);
    const payload = rows[0]?.payload as Record<string, unknown> | undefined;
    const val = typeof payload?.gscVerificationToken === 'string' ? payload.gscVerificationToken.trim() : '';
    gscTokenCache = { value: val, expiresAt: Date.now() + 30_000 };
    return val;
  } catch {
    return '';
  }
}

let _infraGuardsChecked = false;
async function ensureInfrastructureGuards(): Promise<void> {
  if (_infraGuardsChecked) return;
  try {
    await db.execute(sql`SELECT to_regclass('public.user_feedback') AS tbl`);
    _infraGuardsChecked = true;
  } catch (err) {
    console.warn('[InfraGuards] Non-fatal schema readiness check warning:', err);
  }
}

const FEEDBACK_CATEGORIES = new Set(['general', 'bug', 'feature', 'content', 'safety']);

app.post('/api/feedback', publicWriteLimiter, optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const category = FEEDBACK_CATEGORIES.has(String(b.category || '')) ? String(b.category) : 'general';
    const rating = String(b.rating || '') === 'needs_work' ? 'needs_work' : 'helpful';
    const message = String(b.message || '').trim().slice(0, 1000);
    if (!message || message.length < 3) {
      return res.status(400).json({ error: 'অনুগ্রহ করে অন্তত ৩ অক্ষরের মতামত বা বিবরণ লিখুন।' });
    }
    const pagePath = String(b.pagePath || '/').trim().slice(0, 200) || '/';
    const viewName = String(b.viewName || 'home').trim().slice(0, 80) || 'home';
    const userUidHash = req.dbUser?.uid
      ? createHash('sha256').update(req.dbUser.uid).digest('hex').slice(0, 16)
      : null;

    const [created] = await db
      .insert(userFeedback)
      .values({
        externalId: `fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        category,
        rating,
        message,
        pagePath,
        viewName,
        userUidHash
      })
      .returning({
        id: userFeedback.externalId,
        category: userFeedback.category,
        rating: userFeedback.rating,
        createdAt: userFeedback.createdAt
      });

    res.status(201).json({ recorded: true, feedback: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'মতামত সংরক্ষণ করা যায়নি।');
  }
});

app.get('/api/admin/feedback', requireAuth, requireRole(ANALYTICS_VIEW_ROLES), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({
        id: userFeedback.externalId,
        category: userFeedback.category,
        rating: userFeedback.rating,
        message: userFeedback.message,
        pagePath: userFeedback.pagePath,
        viewName: userFeedback.viewName,
        createdAt: userFeedback.createdAt
      })
      .from(userFeedback)
      .orderBy(desc(userFeedback.createdAt))
      .limit(50);

    const helpfulCount = rows.filter(r => r.rating === 'helpful').length;
    const needsWorkCount = rows.filter(r => r.rating === 'needs_work').length;
    res.json({ total: rows.length, helpfulCount, needsWorkCount, items: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load anonymized feedback.');
  }
});

async function startServer() {
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'অনুরোধকৃত API এন্ডপয়েন্ট পাওয়া যায়নি।' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/tutorconnect/api/') || req.path.startsWith('/assets/')) {
        return next();
      }
      try {
        const indexPath = path.join(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const [meta, gscToken] = await Promise.all([resolveShareMeta(req), resolvePublicGscToken()]);
        const isPriv = shouldEmitNoIndexHeader(req.path);
        const locale = req.path.toLowerCase().startsWith('/en/') || req.path.toLowerCase() === '/en' ? 'en' : 'bn';
        const finalHtml = injectOgMeta(transformed, meta, { isPrivate: isPriv, locale, gscToken });
        if (isPriv) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.status(200).set({ 'Content-Type': 'text/html' }).end(finalHtml);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', async (req: Request, res: Response) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/tutorconnect/api/') || req.path.startsWith('/assets/')) {
        return res.status(404).json({ error: 'Resource not found.' });
      }
      if (!fs.existsSync(distIndex)) {
        return res.status(503).send('Build output not found. Please run npm run build.');
      }
      const rawHtml = fs.readFileSync(distIndex, 'utf8');
      const [meta, gscToken] = await Promise.all([resolveShareMeta(req), resolvePublicGscToken()]);
      const isPriv = shouldEmitNoIndexHeader(req.path);
      const locale = req.path.toLowerCase().startsWith('/en/') || req.path.toLowerCase() === '/en' ? 'en' : 'bn';
      const finalHtml = injectOgMeta(rawHtml, meta, { isPrivate: isPriv, locale, gscToken });
      if (isPriv) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res.status(200).set({ 'Content-Type': 'text/html' }).send(finalHtml);
    });
  }

  // Start Automated Friday 06:00 AM (Asia/Dhaka) Weekly Education & Job Digest Scheduler
  const checkFriday6AmSchedule = async () => {
    try {
      const bdt = getBangladeshTimeInfo();
      // Day 5 = Friday in Bangladesh Standard Time; trigger at 06:00 AM or anytime Friday after 6 AM if not yet run for this weekKey
      if (bdt.dayOfWeek === 5 && bdt.hour >= 6) {
        const resDigest = await executeWeeklyEducationJobsDigest('scheduler', bdt.weekKey);
        if (!resDigest.skipped) {
          console.log(`[Scheduler] Friday 6 AM BDT Education & Jobs digest completed:`, resDigest);
        }
      }
    } catch (err) {
      console.warn('[Scheduler] Weekly Education & Jobs check warning:', err);
    }
  };

  setTimeout(() => {
    Promise.all([ensureDatabaseSeeded(), ensureInfrastructureGuards()])
      .then(() => checkFriday6AmSchedule())
      .catch(() => {});
  }, 4000);
  const schedulerInterval = setInterval(checkFriday6AmSchedule, 60_000);

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Akhanei (এখানেই) full-stack server running on http://0.0.0.0:${PORT}`);
  });

  const handleShutdown = (signal: string) => {
    console.log(`[Shutdown] Received ${signal}. Closing HTTP server and PostgreSQL pool...`);
    clearInterval(schedulerInterval);
    server.close(() => {
      closePool()
        .catch(() => {})
        .finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
}

startServer().catch(err => {
  console.error('Server startup error:', err);
  process.exit(1);
});
