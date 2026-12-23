import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsProject } from '@/lib/cms';
import { requireAdminAuth } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function GET(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();

    const projects = [...(data.projects || [])].sort((a, b) => a.order - b.order);
    return NextResponse.json({ ok: true, projects }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[AdminProjects] GET error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch projects' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();

    const body = (await req.json()) as Partial<CmsProject>;
    if (!body.title) {
      return NextResponse.json(
        { ok: false, error: 'Project title is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newProject: CmsProject = {
      id: body.id || `proj-${Date.now()}`,
      slug,
      index: body.index || String((data.projects?.length || 0) + 1).padStart(2, '0'),
      title: body.title,
      category: body.category || 'Website Design & Development',
      filterGroup: body.filterGroup || 'Event & Campaign',
      clientBrand: body.clientBrand || body.title,
      isFelixPlaza: Boolean(body.isFelixPlaza),
      shortDescription: body.shortDescription || '',
      overview: body.overview || '',
      focusAreas: body.focusAreas || [],
      deliverables: body.deliverables || [],
      liveUrl: body.liveUrl || null,
      domain: body.domain || (body.liveUrl ? body.liveUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : ''),
      screenshotSlotPath: body.screenshotSlotPath || `/images/projects/${slug}.webp`,
      imageSrc: body.imageSrc || '/images/hero_studio_visual_1797694259883.jpg',
      accentTone: body.accentTone || '#F5B942',
      visualTheme: body.visualTheme || 'custom',
      order: body.order || (data.projects?.length || 0) + 1,
      published: body.published !== false,
    };

    data.projects = [...(data.projects || []), newProject];
    await saveCmsData(data);

    return NextResponse.json(
      { ok: true, project: newProject },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] POST error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create project' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();

    const body = (await req.json()) as Partial<CmsProject> & { id: string };
    if (!body.id) {
      return NextResponse.json(
        { ok: false, error: 'Project id is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const projects = [...(data.projects || [])];
    const index = projects.findIndex((p) => p.id === body.id || p.slug === body.id);

    if (index === -1) {
      return NextResponse.json(
        { ok: false, error: 'Project not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    projects[index] = {
      ...projects[index],
      ...body,
    };

    data.projects = projects;
    await saveCmsData(data);

    return NextResponse.json(
      { ok: true, project: projects[index] },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] PUT error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update project' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { ok: false, error: 'Missing project id' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    data.projects = (data.projects || []).filter((p) => p.id !== id && p.slug !== id);
    await saveCmsData(data);

    return NextResponse.json(
      { ok: true, message: 'Project deleted' },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] DELETE error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete project' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
