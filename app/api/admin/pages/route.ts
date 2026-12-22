import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, verifyAdminSessionToken, type CmsPages } from '@/lib/cms';

export const dynamic = 'force-dynamic';

function checkAuth(req: NextRequest, secret: string): boolean {
  const authHeader = req.headers.get('authorization');
  const cookieToken = req.cookies.get('pxc_admin_token')?.value;
  const token = authHeader?.replace('Bearer ', '') || cookieToken;
  return verifyAdminSessionToken(token, secret);
}

export async function GET(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ ok: true, pages: data.pages });
  } catch (error) {
    console.error('[AdminPages] GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch pages content' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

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
    return NextResponse.json({ ok: true, pages: data.pages });
  } catch (error) {
    console.error('[AdminPages] PUT error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to update pages content' }, { status: 500 });
  }
}
