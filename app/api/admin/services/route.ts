import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsService } from '@/lib/cms';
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

    const services = [...(data.services || [])].sort((a, b) => a.order - b.order);
    return NextResponse.json({ ok: true, services }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[AdminServices] GET error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch services' },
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

    const body = (await req.json()) as Partial<CmsService>;
    if (!body.title) {
      return NextResponse.json(
        { ok: false, error: 'Service title is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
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

    return NextResponse.json(
      { ok: true, service: newService },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminServices] POST error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create service' },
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

    const body = (await req.json()) as Partial<CmsService> & { id: string };
    if (!body.id) {
      return NextResponse.json(
        { ok: false, error: 'Service id is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const services = [...(data.services || [])];
    const index = services.findIndex((s) => s.id === body.id || s.slug === body.id);

    if (index === -1) {
      return NextResponse.json(
        { ok: false, error: 'Service not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    services[index] = {
      ...services[index],
      ...body,
      budgetOptions: body.budgetOptions || services[index].budgetOptions || [],
    };

    data.services = services;
    await saveCmsData(data);

    return NextResponse.json(
      { ok: true, service: services[index] },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminServices] PUT error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update service' },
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
        { ok: false, error: 'Missing service id' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    data.services = (data.services || []).filter((s) => s.id !== id && s.slug !== id);
    await saveCmsData(data);

    return NextResponse.json(
      { ok: true, message: 'Service deleted' },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminServices] DELETE error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete service' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
