import { NextResponse } from 'next/server';
import { getPublishedProjects } from '@/lib/public-projects';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function GET() {
  try {
    const projects = await getPublishedProjects();
    return NextResponse.json(
      { ok: true, projects },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[CmsProjects] GET error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load published projects' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
