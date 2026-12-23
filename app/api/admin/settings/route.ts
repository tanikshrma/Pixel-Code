import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsGlobalSettings } from '@/lib/cms';
import { getSmtpStatus } from '@/lib/email-service';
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
      {
        ok: true,
        settings: data.settings,
        emailDelivery: getSmtpStatus(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminSettings] GET error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch settings' },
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
    return NextResponse.json(
      { ok: true, settings: data.settings },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminSettings] PUT error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update settings' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
