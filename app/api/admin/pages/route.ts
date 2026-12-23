import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsPages } from '@/lib/cms';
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

    return NextResponse.json(
      { ok: true, pages: data.pages },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminPages] GET error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch pages content' },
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

    const body = (await req.json()) as Partial<CmsPages>;
    data.pages = {
      ...data.pages,
      ...body,
      home: {
        ...data.pages.home,
        ...(body.home || {}),
      },
      about: {
        ...data.pages.about,
        ...(body.about || {}),
      },
      contact: {
        ...data.pages.contact,
        ...(body.contact || {}),
      },
    };

    await saveCmsData(data);
    return NextResponse.json(
      { ok: true, pages: data.pages },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminPages] PUT error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update pages content' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
