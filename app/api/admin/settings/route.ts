import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, verifyAdminSessionToken, type CmsGlobalSettings } from '@/lib/cms';
import { getSmtpStatus } from '@/lib/email-service';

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

    return NextResponse.json({
      ok: true,
      settings: data.settings,
      emailDelivery: getSmtpStatus(),
    });
  } catch (error) {
    console.error('[AdminSettings] GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await req.json()) as Partial<CmsGlobalSettings>;
    data.settings = {
      ...data.settings,
      ...body,
      header: {
        ...data.settings.header,
        ...(body.header || {}),
      },
      footer: {
        ...data.settings.footer,
        ...(body.footer || {}),
      },
      seo: {
        ...data.settings.seo,
        ...(body.seo || {}),
      },
    };

    await saveCmsData(data);
    return NextResponse.json({ ok: true, settings: data.settings });
  } catch (error) {
    console.error('[AdminSettings] PUT error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
