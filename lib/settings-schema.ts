import type { CmsGlobalSettings } from './cms';

export const DEFAULT_GLOBAL_SETTINGS: CmsGlobalSettings = {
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
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanString(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback.slice(0, maxLen);
  return value.trim().slice(0, maxLen);
}

function cleanYear(value: unknown, fallback: number): number {
  const num =
    typeof value === 'number'
      ? Math.trunc(value)
      : typeof value === 'string'
        ? Number.parseInt(value.trim(), 10)
        : NaN;
  if (Number.isFinite(num) && num >= 2000 && num <= 2100) {
    return num;
  }
  return fallback;
}

export function normalizeGlobalSettings(
  input: Partial<CmsGlobalSettings> | null | undefined,
  base: CmsGlobalSettings = DEFAULT_GLOBAL_SETTINGS
): CmsGlobalSettings {
  const src: Partial<CmsGlobalSettings> =
    input && typeof input === 'object' ? input : {};
  const srcHeader: Partial<CmsGlobalSettings['header']> =
    src.header && typeof src.header === 'object' ? src.header : {};
  const srcFooter: Partial<CmsGlobalSettings['footer']> =
    src.footer && typeof src.footer === 'object' ? src.footer : {};
  const srcSeo: Partial<CmsGlobalSettings['seo']> =
    src.seo && typeof src.seo === 'object' ? src.seo : {};

  const baseSafe: CmsGlobalSettings = {
    ...DEFAULT_GLOBAL_SETTINGS,
    ...base,
    header: {
      ...DEFAULT_GLOBAL_SETTINGS.header,
      ...(base?.header || {}),
    },
    footer: {
      ...DEFAULT_GLOBAL_SETTINGS.footer,
      ...(base?.footer || {}),
    },
    seo: {
      ...DEFAULT_GLOBAL_SETTINGS.seo,
      ...(base?.seo || {}),
    },
  };

  const phoneDisplay = cleanString(
    src.phoneDisplay,
    baseSafe.phoneDisplay,
    40
  );
  const rawPhoneTel = cleanString(src.phoneTel, baseSafe.phoneTel, 50);
  const phoneTel =
    rawPhoneTel ||
    (phoneDisplay ? `tel:${phoneDisplay.replace(/\s+/g, '')}` : '');

  return {
    siteName: cleanString(src.siteName, baseSafe.siteName, 120),
    tagline: cleanString(src.tagline, baseSafe.tagline, 200),
    siteUrl: cleanString(src.siteUrl, baseSafe.siteUrl, 300),
    phoneDisplay,
    phoneTel,
    email: cleanString(src.email, baseSafe.email, 160),
    instagramUrl: cleanString(src.instagramUrl, baseSafe.instagramUrl, 300),
    facebookUrl: cleanString(src.facebookUrl, baseSafe.facebookUrl, 300),
    copyrightYear: cleanYear(src.copyrightYear, baseSafe.copyrightYear),
    header: {
      ctaText: cleanString(srcHeader.ctaText, baseSafe.header.ctaText, 80),
      ctaLink: cleanString(srcHeader.ctaLink, baseSafe.header.ctaLink, 200),
      tagline: cleanString(srcHeader.tagline, baseSafe.header.tagline, 200),
    },
    footer: {
      description: cleanString(
        srcFooter.description,
        baseSafe.footer.description,
        600
      ),
      copyright: cleanString(
        srcFooter.copyright,
        baseSafe.footer.copyright,
        240
      ),
    },
    seo: {
      defaultTitle: cleanString(
        srcSeo.defaultTitle,
        baseSafe.seo.defaultTitle,
        200
      ),
      titleTemplate: cleanString(
        srcSeo.titleTemplate,
        baseSafe.seo.titleTemplate,
        160
      ),
      defaultDescription: cleanString(
        srcSeo.defaultDescription,
        baseSafe.seo.defaultDescription,
        500
      ),
      ogImage: cleanString(srcSeo.ogImage, baseSafe.seo.ogImage, 300),
    },
  };
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateGlobalSettings(
  settings: CmsGlobalSettings
):
  | { ok: true }
  | { ok: false; error: string; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  if (!settings.siteName || settings.siteName.trim().length < 2) {
    fieldErrors.siteName = 'Studio name must be at least 2 characters.';
  }
  if (!settings.email || !EMAIL_RE.test(settings.email.trim())) {
    fieldErrors.email = 'Please enter a valid contact email address.';
  }
  if (!settings.phoneDisplay || settings.phoneDisplay.trim().length < 6) {
    fieldErrors.phoneDisplay = 'Please enter a valid phone number.';
  }
  if (settings.siteUrl && !isValidHttpUrl(settings.siteUrl)) {
    fieldErrors.siteUrl = 'Site URL must start with http:// or https://.';
  }
  if (settings.instagramUrl && !isValidHttpUrl(settings.instagramUrl)) {
    fieldErrors.instagramUrl =
      'Instagram URL must start with http:// or https://.';
  }
  if (settings.facebookUrl && !isValidHttpUrl(settings.facebookUrl)) {
    fieldErrors.facebookUrl =
      'Facebook URL must start with http:// or https://.';
  }
  if (
    !Number.isInteger(settings.copyrightYear) ||
    settings.copyrightYear < 2000 ||
    settings.copyrightYear > 2100
  ) {
    fieldErrors.copyrightYear =
      'Copyright year must be a valid 4-digit year (2000–2100).';
  }

  const keys = Object.keys(fieldErrors);
  if (keys.length > 0) {
    return {
      ok: false,
      error: fieldErrors[keys[0]],
      fieldErrors,
    };
  }

  return { ok: true };
}
