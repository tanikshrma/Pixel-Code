import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, verifyAdminSessionToken, type CmsService } from '@/lib/cms';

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

    const services = [...(data.services || [])].sort((a, b) => a.order - b.order);
    return NextResponse.json({ ok: true, services });
  } catch (error) {
    console.error('[AdminServices] GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch services' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await req.json()) as Partial<CmsService>;
    if (!body.title) {
      return NextResponse.json({ ok: false, error: 'Service title is required' }, { status: 400 });
    }

    const newService: CmsService = {
      id: body.id || `service-${Date.now()}`,
      number: body.number || String((data.services?.length || 0) + 1).padStart(2, '0'),
      slug: body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: body.title,
      shortTitle: body.shortTitle || body.title,
      description: body.description || '',
      detailedDescription: body.detailedDescription || '',
      idealFor: body.idealFor || '',
      deliverables: body.deliverables || [],
      ctaLabel: body.ctaLabel || 'Start a Project',
      contactServiceValue: body.contactServiceValue || body.title,
      iconKey: body.iconKey || 'monitor',
      order: body.order || (data.services?.length || 0) + 1,
      published: body.published !== false,
      budgetOptions: body.budgetOptions || [
        { id: `b-${Date.now()}-1`, label: '₹5,000 – ₹10,000', enabled: true, order: 1 },
        { id: `b-${Date.now()}-2`, label: '₹10,000 – ₹20,000', enabled: true, order: 2 },
        { id: `b-${Date.now()}-3`, label: '₹20,000+', enabled: true, order: 3 },
      ],
    };

    data.services = [...(data.services || []), newService];
    await saveCmsData(data);

    return NextResponse.json({ ok: true, service: newService });
  } catch (error) {
    console.error('[AdminServices] POST error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to create service' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await req.json()) as Partial<CmsService> & { id: string };
    if (!body.id) {
      return NextResponse.json({ ok: false, error: 'Service id is required' }, { status: 400 });
    }

    const services = [...(data.services || [])];
    const index = services.findIndex((s) => s.id === body.id || s.slug === body.id);

    if (index === -1) {
      return NextResponse.json({ ok: false, error: 'Service not found' }, { status: 404 });
    }

    services[index] = {
      ...services[index],
      ...body,
      // Retain or update budget options
      budgetOptions: body.budgetOptions || services[index].budgetOptions || [],
    };

    data.services = services;
    await saveCmsData(data);

    return NextResponse.json({ ok: true, service: services[index] });
  } catch (error) {
    console.error('[AdminServices] PUT error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to update service' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ ok: false, error: 'Missing service id' }, { status: 400 });
    }

    data.services = (data.services || []).filter((s) => s.id !== id && s.slug !== id);
    await saveCmsData(data);

    return NextResponse.json({ ok: true, message: 'Service deleted' });
  } catch (error) {
    console.error('[AdminServices] DELETE error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to delete service' }, { status: 500 });
  }
}
