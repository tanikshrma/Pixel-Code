import { getCmsData, type CmsProject } from './cms';
import { PROJECTS, type ProjectItem } from '@/data/projects';
import { listProjectsFromFirestoreRest } from './firestore-rest';
import { normalizeCmsProject } from './project-schema';

function toProjectItem(
  cms: CmsProject,
  staticMatch?: ProjectItem
): ProjectItem {
  const cmsImage = (cms.imageSrc || '').trim();
  const staticImage = (staticMatch?.imageSrc || '').trim();
  const usesOriginalScreenshot =
    Boolean(staticMatch) && Boolean(cmsImage) && cmsImage === staticImage;

  return {
    slug: cms.slug,
    index: cms.index || staticMatch?.index || String(cms.order).padStart(2, '0'),
    title: cms.title,
    category: cms.category || staticMatch?.category || 'Website Design & Development',
    filterGroup: cms.filterGroup || staticMatch?.filterGroup || 'Event & Campaign',
    clientBrand: cms.clientBrand || staticMatch?.clientBrand || cms.title,
    isFelixPlaza: cms.isFelixPlaza ?? staticMatch?.isFelixPlaza ?? false,
    shortDescription: cms.shortDescription || staticMatch?.shortDescription || '',
    overview: cms.overview || staticMatch?.overview || cms.shortDescription || '',
    focusAreas:
      Array.isArray(cms.focusAreas) && cms.focusAreas.length > 0
        ? cms.focusAreas
        : staticMatch?.focusAreas || [],
    deliverables:
      Array.isArray(cms.deliverables) && cms.deliverables.length > 0
        ? cms.deliverables
        : staticMatch?.deliverables || [],
    liveUrl: cms.liveUrl !== undefined ? cms.liveUrl : staticMatch?.liveUrl ?? null,
    domain:
      cms.domain ||
      (cms.liveUrl
        ? cms.liveUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
        : staticMatch?.domain || ''),
    screenshotSlotPath:
      cms.screenshotSlotPath ||
      staticMatch?.screenshotSlotPath ||
      `public/images/${cms.slug}.webp`,
    imageSrc: cmsImage || undefined,
    imageWidth: usesOriginalScreenshot ? staticMatch?.imageWidth : undefined,
    imageHeight: usesOriginalScreenshot ? staticMatch?.imageHeight : undefined,
    isFullPageScreenshot: usesOriginalScreenshot
      ? staticMatch?.isFullPageScreenshot
      : false,
    accentTone: cms.accentTone || staticMatch?.accentTone || '#F5B942',
    visualTheme: cms.visualTheme || staticMatch?.visualTheme || 'custom',
  };
}

/**
 * Resolves the live list of published portfolio projects by merging:
 * 1. Static baseline metadata from data/projects.ts
 * 2. Local CMS records from data/cms-data.json
 * 3. Cloud Firestore /projects records (when available)
 */
export async function getPublishedProjects(): Promise<ProjectItem[]> {
  const staticBySlug = new Map<string, ProjectItem>(
    PROJECTS.map((item) => [item.slug, item])
  );

  const mergedBySlug = new Map<string, CmsProject>();

  PROJECTS.forEach((p, idx) => {
    mergedBySlug.set(
      p.slug,
      normalizeCmsProject(
        {
          id: p.slug,
          slug: p.slug,
          index: p.index,
          title: p.title,
          category: p.category,
          filterGroup: p.filterGroup,
          clientBrand: p.clientBrand,
          isFelixPlaza: p.isFelixPlaza,
          shortDescription: p.shortDescription,
          overview: p.overview,
          focusAreas: p.focusAreas,
          deliverables: p.deliverables,
          liveUrl: p.liveUrl,
          domain: p.domain,
          screenshotSlotPath: p.screenshotSlotPath,
          imageSrc: p.imageSrc || '',
          accentTone: p.accentTone,
          visualTheme: p.visualTheme,
          order: idx + 1,
          published: true,
        },
        undefined,
        idx + 1
      )
    );
  });

  try {
    const cmsData = await getCmsData();
    if (Array.isArray(cmsData.projects)) {
      cmsData.projects.forEach((proj, idx) => {
        const normalized = normalizeCmsProject(proj, undefined, idx + 1);
        if (normalized.slug) {
          mergedBySlug.set(normalized.slug, normalized);
        }
      });
    }
  } catch (err) {
    console.warn('[PublicProjects] Failed to read cms-data.json:', err);
  }

  try {
    const fsProjects = await listProjectsFromFirestoreRest();
    if (Array.isArray(fsProjects)) {
      fsProjects.forEach((proj, idx) => {
        const normalized = normalizeCmsProject(proj, undefined, idx + 1);
        if (normalized.slug) {
          mergedBySlug.set(normalized.slug, normalized);
        }
      });
    }
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code !== 'FIRESTORE_PERMISSION_DENIED' && code !== 'FIRESTORE_404') {
      console.warn(
        '[PublicProjects] Firestore projects fetch skipped:',
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  return Array.from(mergedBySlug.values())
    .filter((p) => p.published !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => toProjectItem(p, staticBySlug.get(p.slug)));
}
