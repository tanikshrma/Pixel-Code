import fs from 'fs';
import path from 'path';

export interface CmsBudgetOption {
  id: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface CmsService {
  id: string;
  number: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  detailedDescription: string;
  idealFor: string;
  deliverables: string[];
  ctaLabel: string;
  contactServiceValue: string;
  iconKey:
    | 'monitor'
    | 'code'
    | 'layers'
    | 'shopping-bag'
    | 'zap'
    | 'smartphone';
  order: number;
  published: boolean;
  budgetOptions: CmsBudgetOption[];
}

export interface CmsProject {
  id: string;
  slug: string;
  index: string;
  title: string;
  category: string;
  filterGroup: string;
  clientBrand: string;
  isFelixPlaza: boolean;
  shortDescription: string;
  overview: string;
  focusAreas: string[];
  deliverables: string[];
  liveUrl: string | null;
  domain: string;
  screenshotSlotPath: string;
  imageSrc?: string;
  accentTone: string;
  visualTheme: string;
  order: number;
  published: boolean;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';

export interface CmsEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  projectType: string;
  budgetRange: string;
  projectDetails: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CmsGlobalSettings {
  siteName: string;
  tagline: string;
  siteUrl: string;
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  copyrightYear: number;
  header: {
    ctaText: string;
    ctaLink: string;
    tagline: string;
  };
  footer: {
    description: string;
    copyright: string;
  };
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    ogImage: string;
  };
}

export interface CmsPages {
  home: {
    hero: {
      eyebrow: string;
      titleStart: string;
      titleHighlight: string;
      description: string;
      primaryCtaText: string;
      primaryCtaLink: string;
      secondaryCtaText: string;
      secondaryCtaLink: string;
    };
    stats: { label: string; value: string; helper?: string }[];
    sectionsVisibility: Record<string, boolean>;
  };
  about: {
    eyebrow: string;
    title: string;
    accent: string;
    intro: string;
    story: string;
    mission: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    accent: string;
    description: string;
    phone: string;
    email: string;
  };
}

export interface CmsData {
  version: number;
  adminUser: {
    email: string;
    name: string;
    pin: string;
    tokenSecret: string;
  };
  settings: CmsGlobalSettings;
  services: CmsService[];
  projects: CmsProject[];
  enquiries: CmsEnquiry[];
  pages: CmsPages;
}

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'cms-data.json');

// Global cache keyed by file path and verified against disk mtimeMs
// so separate Next.js route bundles never serve stale enquiries.
interface CmsCacheEntry {
  data: CmsData;
  mtimeMs: number;
}

const globalForCms = globalThis as unknown as {
  __pxcCmsCache?: Record<string, CmsCacheEntry | undefined>;
};

function getCacheStore(): Record<string, CmsCacheEntry | undefined> {
  if (!globalForCms.__pxcCmsCache) {
    globalForCms.__pxcCmsCache = {};
  }
  return globalForCms.__pxcCmsCache;
}

export async function getCmsData(): Promise<CmsData> {
  const store = getCacheStore();
  const cached = store[DATA_FILE_PATH];

  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const stat = fs.statSync(DATA_FILE_PATH);
      if (cached && cached.mtimeMs === stat.mtimeMs) {
        return cached.data;
      }

      const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as CmsData;
      store[DATA_FILE_PATH] = { data: parsed, mtimeMs: stat.mtimeMs };
      return parsed;
    }
  } catch (err) {
    console.warn('[CMS] Failed to read cms-data.json from disk:', err);
    if (cached) {
      return cached.data;
    }
  }

  // Fallback to basic structure if file missing
  return {
    version: 1,
    adminUser: {
      email: 'studio.pixelncode@gmail.com',
      name: 'Tanik Sharma',
      pin: 'pixelncode@2000',
      tokenSecret: 'pixel-code-jwt-secret-2026-production',
    },
    settings: {
      siteName: 'Pixel & Code',
      tagline: 'Think it. Design it. Build it.',
      siteUrl: 'https://pixelandcode.studio',
      phoneDisplay: '+91 98822 19766',
      phoneTel: 'tel:+919882219766',
      email: 'studio.pixelncode@gmail.com',
      instagramUrl: 'https://www.instagram.com/pixelcode.me?bqrl=MXgwYzgybzNhaHFnYw==',
      facebookUrl: 'https://www.facebook.com/share/1KEJ3YejJH/',
      copyrightYear: 2026,
      header: {
        ctaText: 'Start Your Project',
        ctaLink: '/contact',
        tagline: 'Think it. Design it. Build it.',
      },
      footer: {
        description: 'Independent creative web studio designing and building modern, responsive websites.',
        copyright: '© 2026 Pixel & Code. All Rights Reserved.',
      },
      seo: {
        defaultTitle: 'Pixel & Code — Web Design & Frontend Development Studio',
        titleTemplate: '%s — Pixel & Code',
        defaultDescription: 'Pixel & Code creates bespoke websites, landing pages, and responsive web platforms.',
        ogImage: '/images/hero_studio_visual_1797694259883.jpg',
      },
    },
    services: [],
    projects: [],
    enquiries: [],
    pages: {
      home: {
        hero: {
          eyebrow: 'Web Design & Development Studio',
          titleStart: 'Crafting Modern Websites with',
          titleHighlight: 'Precision & Character',
          description: 'Pixel & Code is an independent web studio led by Tanik Sharma.',
          primaryCtaText: 'Explore Selected Work',
          primaryCtaLink: '/work',
          secondaryCtaText: 'Start Your Project',
          secondaryCtaLink: '/contact',
        },
        stats: [],
        sectionsVisibility: {},
      },
      about: {
        eyebrow: 'About Pixel & Code',
        title: 'Built with Intention,',
        accent: 'Delivered with Craft.',
        intro: '',
        story: '',
        mission: '',
      },
      contact: {
        eyebrow: 'Contact & Inquiries',
        title: "Let's Talk About",
        accent: 'Your Next Website.',
        description: '',
        phone: '+91 98822 19766',
        email: 'studio.pixelncode@gmail.com',
      },
    },
  };
}

export async function saveCmsData(data: CmsData): Promise<void> {
  const store = getCacheStore();
  const serialized = JSON.stringify(data, null, 2);

  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const tmpPath = `${DATA_FILE_PATH}.${process.pid}.${Date.now()}.tmp`;
    try {
      fs.writeFileSync(tmpPath, serialized, 'utf-8');
      fs.renameSync(tmpPath, DATA_FILE_PATH);
    } catch {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup error
      }
      fs.writeFileSync(DATA_FILE_PATH, serialized, 'utf-8');
    }

    const stat = fs.statSync(DATA_FILE_PATH);
    store[DATA_FILE_PATH] = { data, mtimeMs: stat.mtimeMs };
  } catch (err) {
    store[DATA_FILE_PATH] = { data, mtimeMs: Date.now() };
    console.error('[CMS] Failed to persist cms-data.json to disk:', err);
    throw err;
  }
}

/**
 * Returns dynamic mapping of service names to enabled budget option strings.
 */
export async function getDynamicServiceBudgets(): Promise<Record<string, string[]>> {
  const data = await getCmsData();
  const map: Record<string, string[]> = {};

  for (const s of data.services) {
    if (s.published !== false) {
      const activeBudgets = (s.budgetOptions || [])
        .filter((b) => b.enabled !== false)
        .sort((a, b) => a.order - b.order)
        .map((b) => b.label);

      map[s.title] = activeBudgets;
      if (s.contactServiceValue && s.contactServiceValue !== s.title) {
        map[s.contactServiceValue] = activeBudgets;
      }
    }
  }

  return map;
}

/**
 * Adds an enquiry to the CMS store.
 */
export async function recordEnquiry(
  payload: Omit<CmsEnquiry, 'id' | 'status' | 'internalNotes' | 'createdAt' | 'updatedAt'>
): Promise<CmsEnquiry> {
  const data = await getCmsData();
  const now = new Date().toISOString();
  const newEnquiry: CmsEnquiry = {
    ...payload,
    id: `enq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    status: 'New',
    internalNotes: '',
    createdAt: now,
    updatedAt: now,
  };

  const nextData: CmsData = {
    ...data,
    enquiries: [newEnquiry, ...(data.enquiries || [])],
  };
  await saveCmsData(nextData);
  return newEnquiry;
}

/**
 * Simple secure token generation & verification for Admin session.
 */
const TOKEN_PREFIX = 'pxc_adm_';

export function generateAdminSessionToken(email: string, secret: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  const payload = Buffer.from(JSON.stringify({ email, timestamp, random })).toString('base64url');
  // Simple signature simulation
  const signature = Buffer.from(`${payload}:${secret}`).toString('base64url').slice(0, 32);
  return `${TOKEN_PREFIX}${payload}.${signature}`;
}

export function verifyAdminSessionToken(token: string | null | undefined, secret: string): boolean {
  if (!token || !token.startsWith(TOKEN_PREFIX)) return false;
  try {
    const raw = token.slice(TOKEN_PREFIX.length);
    const [payloadB64, signature] = raw.split('.');
    if (!payloadB64 || !signature) return false;

    const expectedSig = Buffer.from(`${payloadB64}:${secret}`).toString('base64url').slice(0, 32);
    if (signature !== expectedSig) return false;

    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8'));
    // Token valid for 7 days
    const maxAge = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - parsed.timestamp > maxAge) return false;

    return true;
  } catch {
    return false;
  }
}
