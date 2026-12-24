import type { CmsProject } from './cms';

function cleanStr(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback.slice(0, maxLen);
  return value.trim().slice(0, maxLen);
}

export function sanitizeProjectId(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
  return cleaned || `proj-${Date.now()}`;
}

export function sanitizeProjectSlug(raw: string, fallbackTitle: string): string {
  const base = (raw || fallbackTitle || `project-${Date.now()}`)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
  return base || `project-${Date.now()}`;
}

export function isValidImageSrc(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidHttpUrlOrEmpty(value: string | null | undefined): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeCmsProject(
  input: Partial<CmsProject>,
  existing?: Partial<CmsProject>,
  defaultOrder = 1
): CmsProject {
  const title = cleanStr(input.title ?? existing?.title, '', 160);
  const slug = sanitizeProjectSlug(
    cleanStr(input.slug ?? existing?.slug, '', 160),
    title
  );
  const id = sanitizeProjectId(
    cleanStr(input.id ?? existing?.id, slug || `proj-${Date.now()}`, 128)
  );

  const rawLiveUrl =
    input.liveUrl !== undefined ? input.liveUrl : existing?.liveUrl ?? null;
  const liveUrl =
    typeof rawLiveUrl === 'string' && rawLiveUrl.trim()
      ? rawLiveUrl.trim().slice(0, 400)
      : null;

  const domainFallback = liveUrl
    ? liveUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
    : '';
  const domain = cleanStr(
    input.domain ?? existing?.domain,
    domainFallback,
    200
  );

  const orderRaw =
    typeof input.order === 'number'
      ? Math.trunc(input.order)
      : typeof existing?.order === 'number'
        ? Math.trunc(existing.order)
        : defaultOrder;
  const order =
    Number.isFinite(orderRaw) && orderRaw >= 1 && orderRaw <= 1000
      ? orderRaw
      : Math.max(1, Math.min(1000, defaultOrder));

  const index = cleanStr(
    input.index ?? existing?.index,
    String(order).padStart(2, '0'),
    16
  );

  const filterGroup = cleanStr(
    input.filterGroup ?? existing?.filterGroup,
    'Event & Campaign',
    120
  );
  const category = cleanStr(
    input.category ?? existing?.category,
    filterGroup || 'Website Design & Development',
    120
  );

  const normalizeList = (arr: unknown, fallback: string[]): string[] => {
    const source = Array.isArray(arr) ? arr : fallback;
    return source
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim().slice(0, 240))
      .filter(Boolean)
      .slice(0, 20);
  };

  const imageSrc = cleanStr(
    input.imageSrc !== undefined ? input.imageSrc : existing?.imageSrc,
    '',
    1000
  );

  return {
    id,
    slug,
    index,
    title,
    category,
    filterGroup,
    clientBrand: cleanStr(
      input.clientBrand ?? existing?.clientBrand,
      title || 'Client',
      120
    ),
    isFelixPlaza:
      typeof input.isFelixPlaza === 'boolean'
        ? input.isFelixPlaza
        : Boolean(existing?.isFelixPlaza),
    shortDescription: cleanStr(
      input.shortDescription ?? existing?.shortDescription,
      '',
      800
    ),
    overview: cleanStr(input.overview ?? existing?.overview, '', 3000),
    focusAreas: normalizeList(input.focusAreas, existing?.focusAreas || []),
    deliverables: normalizeList(
      input.deliverables,
      existing?.deliverables || []
    ),
    liveUrl,
    domain,
    screenshotSlotPath: cleanStr(
      input.screenshotSlotPath ?? existing?.screenshotSlotPath,
      `/images/${slug}.webp`,
      300
    ),
    imageSrc,
    accentTone: cleanStr(
      input.accentTone ?? existing?.accentTone,
      '#F5B942',
      32
    ),
    visualTheme: cleanStr(
      input.visualTheme ?? existing?.visualTheme,
      'custom',
      64
    ),
    order,
    published:
      input.published !== undefined
        ? input.published !== false
        : existing?.published !== false,
  };
}
