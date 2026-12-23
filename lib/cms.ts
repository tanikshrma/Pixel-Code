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
  settings: CmsGlobalSettings;
  services: CmsService[];
  projects: CmsProject[];
  enquiries: CmsEnquiry[];
  pages: CmsPages;
}

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'cms-data.json');

// Global cache keyed by file path and verified against disk mtimeMs + size
// so separate Next.js route bundles never serve stale enquiries.
interface CmsCacheEntry {
  data: CmsData;
  mtimeMs: number;
  size: number;
}

const globalForCms = globalThis as unknown as {
  __pxcCmsCache?: Record<string, CmsCacheEntry | undefined>;
  __pxcCmsWriteQueue?: Promise<void>;
};

function getCacheStore(): Record<string, CmsCacheEntry | undefined> {
  if (!globalForCms.__pxcCmsCache) {
    globalForCms.__pxcCmsCache = {};
  }
  return globalForCms.__pxcCmsCache;
}

function withCmsWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalForCms.__pxcCmsWriteQueue ?? Promise.resolve();
  let releaseNext!: () => void;
  const next = new Promise<void>((resolve) => {
    releaseNext = resolve;
  });
  globalForCms.__pxcCmsWriteQueue = previous.then(() => next, () => next);
  return previous.then(task, task).finally(() => {
    releaseNext();
  });
}

function getFsErrorDetails(err: unknown): {
  code?: string;
  syscall?: string;
  message: string;
} {
  if (err && typeof err === 'object') {
    const e = err as NodeJS.ErrnoException;
    return {
      code: typeof e.code === 'string' ? e.code : undefined,
      syscall: typeof e.syscall === 'string' ? e.syscall : undefined,
      message: e.message || String(err),
    };
  }
  return { message: String(err) };
}

export async function getCmsData(): Promise<CmsData> {
  const store = getCacheStore();
  const cached = store[DATA_FILE_PATH];

  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const stat = fs.statSync(DATA_FILE_PATH);
      if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
        return cached.data;
      }

      const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as CmsData;
      store[DATA_FILE_PATH] = {
        data: parsed,
        mtimeMs: stat.mtimeMs,
        size: stat.size,
      };
      return parsed;
    }
  } catch (err) {
    console.warn('[CMS] Failed to read cms-data.json from disk:', getFsErrorDetails(err));
    if (cached) {
      return cached.data;
    }
  }

  // Fallback to basic structure if file missing
  return {
    version: 1,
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
        description:
          'Personal portfolio & creative brand of Tanik Sharma, Independent Website Designer & Developer building custom, responsive websites.',
        copyright: '© 2026 Pixel & Code by Tanik Sharma. All Rights Reserved.',
      },
      seo: {
        defaultTitle:
          'Tanik Sharma — Independent Website Designer & Developer | Pixel & Code',
        titleTemplate: '%s — Tanik Sharma · Pixel & Code',
        defaultDescription:
          'Personal portfolio of Tanik Sharma, Independent Website Designer & Developer creating custom websites, WordPress builds, and modern UI/UX under Pixel & Code.',
        ogImage: '/images/hero_studio_visual_1797694259883.jpg',
      },
    },
    services: [],
    projects: [],
    enquiries: [],
    pages: {
      home: {
        hero: {
          eyebrow: 'Tanik Sharma · Independent Website Designer & Developer',
          titleStart: 'Crafting Modern Websites with',
          titleHighlight: 'Precision & Character',
          description:
            "I'm Tanik Sharma, an Independent Website Designer & Developer creating custom websites under Pixel & Code.",
          primaryCtaText: 'Explore My Work',
          primaryCtaLink: '/work',
          secondaryCtaText: 'Start Your Project',
          secondaryCtaLink: '/contact',
        },
        stats: [],
        sectionsVisibility: {},
      },
      about: {
        eyebrow: 'About Me · Pixel & Code',
        title: 'Tanik Sharma —',
        accent: 'Independent Designer & Developer.',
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

function writeCmsDataUnlocked(data: CmsData): void {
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
    } catch (renameErr) {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup error
      }
      const code =
        renameErr && typeof renameErr === 'object'
          ? (renameErr as NodeJS.ErrnoException).code
          : undefined;
      if (code === 'EROFS' || code === 'EACCES' || code === 'EPERM') {
        throw renameErr;
      }
      fs.writeFileSync(DATA_FILE_PATH, serialized, 'utf-8');
    }

    const stat = fs.statSync(DATA_FILE_PATH);
    store[DATA_FILE_PATH] = {
      data,
      mtimeMs: stat.mtimeMs,
      size: stat.size,
    };
  } catch (err) {
    console.error('[CMS] Failed to persist cms-data.json to disk:', {
      ...getFsErrorDetails(err),
      path: DATA_FILE_PATH,
    });
    throw err;
  }
}

export async function saveCmsData(data: CmsData): Promise<void> {
  return withCmsWriteLock(async () => {
    writeCmsDataUnlocked(data);
  });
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
 * Adds an enquiry to the CMS store atomically under the write lock.
 */
export async function recordEnquiry(
  payload: Omit<CmsEnquiry, 'id' | 'status' | 'internalNotes' | 'createdAt' | 'updatedAt'>
): Promise<CmsEnquiry> {
  return withCmsWriteLock(async () => {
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
    writeCmsDataUnlocked(nextData);
    return newEnquiry;
  });
}

