import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, verifyAdminSessionToken, type CmsBudgetOption } from '@/lib/cms';

export const dynamic = 'force-dynamic';

function checkAuth(req: NextRequest, secret: string): boolean {
  const authHeader = req.headers.get('authorization');
  const cookieToken = req.cookies.get('pxc_admin_token')?.value;
  const token = authHeader?.replace('Bearer ', '') || cookieToken;
  return verifyAdminSessionToken(token, secret);
}

export async function POST(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { serviceId, budgetOption } = body as {
      serviceId: string;
      budgetOption: Partial<CmsBudgetOption>;
    };

    if (!serviceId || !budgetOption?.label) {
      return NextResponse.json(
        { ok: false, error: 'serviceId and budgetOption.label are required' },
        { status: 400 }
      );
    }

    const services = [...(data.services || [])];
    const serviceIndex = services.findIndex(
      (s) => s.id === serviceId || s.slug === serviceId
    );

    if (serviceIndex === -1) {
      return NextResponse.json({ ok: false, error: 'Service not found' }, { status: 404 });
    }

    const service = services[serviceIndex];
    const currentOptions = service.budgetOptions || [];

    const newOption: CmsBudgetOption = {
      id: budgetOption.id || `b-${Date.now()}`,
      label: budgetOption.label.trim(),
      enabled: budgetOption.enabled !== false,
      order: budgetOption.order || currentOptions.length + 1,
    };

    service.budgetOptions = [...currentOptions, newOption].sort((a, b) => a.order - b.order);
    services[serviceIndex] = service;

    data.services = services;
    await saveCmsData(data);

    return NextResponse.json({
      ok: true,
      serviceId,
      budgetOptions: service.budgetOptions,
    });
  } catch (error) {
    console.error('[AdminBudgets] POST error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to add budget option' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { serviceId, budgetOptions } = body as {
      serviceId: string;
      budgetOptions: CmsBudgetOption[];
    };

    if (!serviceId || !Array.isArray(budgetOptions)) {
      return NextResponse.json(
        { ok: false, error: 'serviceId and budgetOptions array are required' },
        { status: 400 }
      );
    }

    const services = [...(data.services || [])];
    const serviceIndex = services.findIndex(
      (s) => s.id === serviceId || s.slug === serviceId
    );

    if (serviceIndex === -1) {
      return NextResponse.json({ ok: false, error: 'Service not found' }, { status: 404 });
    }

    services[serviceIndex].budgetOptions = budgetOptions.sort((a, b) => a.order - b.order);
    data.services = services;
    await saveCmsData(data);

    return NextResponse.json({
      ok: true,
      serviceId,
      budgetOptions: services[serviceIndex].budgetOptions,
    });
  } catch (error) {
    console.error('[AdminBudgets] PUT error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to update budgets' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const serviceId = searchParams.get('serviceId');
    const budgetId = searchParams.get('budgetId');

    if (!serviceId || !budgetId) {
      return NextResponse.json(
        { ok: false, error: 'serviceId and budgetId are required' },
        { status: 400 }
      );
    }

    const services = [...(data.services || [])];
    const serviceIndex = services.findIndex(
      (s) => s.id === serviceId || s.slug === serviceId
    );

    if (serviceIndex === -1) {
      return NextResponse.json({ ok: false, error: 'Service not found' }, { status: 404 });
    }

    services[serviceIndex].budgetOptions = (services[serviceIndex].budgetOptions || []).filter(
      (b) => b.id !== budgetId
    );

    data.services = services;
    await saveCmsData(data);

    return NextResponse.json({
      ok: true,
      serviceId,
      budgetOptions: services[serviceIndex].budgetOptions,
    });
  } catch (error) {
    console.error('[AdminBudgets] DELETE error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to delete budget' }, { status: 500 });
  }
}
