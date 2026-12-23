import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsBudgetOption } from '@/lib/cms';
import { requireAdminAuth } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();

    const body = await req.json();
    const { serviceId, budgetOption } = body as {
      serviceId: string;
      budgetOption: Partial<CmsBudgetOption>;
    };

    if (!serviceId || !budgetOption?.label) {
      return NextResponse.json(
        { ok: false, error: 'serviceId and budgetOption.label are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const services = [...(data.services || [])];
    const serviceIndex = services.findIndex(
      (s) => s.id === serviceId || s.slug === serviceId
    );

    if (serviceIndex === -1) {
      return NextResponse.json(
        { ok: false, error: 'Service not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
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

    return NextResponse.json(
      {
        ok: true,
        serviceId,
        budgetOptions: service.budgetOptions,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminBudgets] POST error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to add budget option' },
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

    const body = await req.json();
    const { serviceId, budgetOptions } = body as {
      serviceId: string;
      budgetOptions: CmsBudgetOption[];
    };

    if (!serviceId || !Array.isArray(budgetOptions)) {
      return NextResponse.json(
        { ok: false, error: 'serviceId and budgetOptions array are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const services = [...(data.services || [])];
    const serviceIndex = services.findIndex(
      (s) => s.id === serviceId || s.slug === serviceId
    );

    if (serviceIndex === -1) {
      return NextResponse.json(
        { ok: false, error: 'Service not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    services[serviceIndex].budgetOptions = budgetOptions.sort((a, b) => a.order - b.order);
    data.services = services;
    await saveCmsData(data);

    return NextResponse.json(
      {
        ok: true,
        serviceId,
        budgetOptions: services[serviceIndex].budgetOptions,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminBudgets] PUT error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update budgets' },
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
    const serviceId = searchParams.get('serviceId');
    const budgetId = searchParams.get('budgetId');

    if (!serviceId || !budgetId) {
      return NextResponse.json(
        { ok: false, error: 'serviceId and budgetId are required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const services = [...(data.services || [])];
    const serviceIndex = services.findIndex(
      (s) => s.id === serviceId || s.slug === serviceId
    );

    if (serviceIndex === -1) {
      return NextResponse.json(
        { ok: false, error: 'Service not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    services[serviceIndex].budgetOptions = (services[serviceIndex].budgetOptions || []).filter(
      (b) => b.id !== budgetId
    );

    data.services = services;
    await saveCmsData(data);

    return NextResponse.json(
      {
        ok: true,
        serviceId,
        budgetOptions: services[serviceIndex].budgetOptions,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminBudgets] DELETE error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete budget' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
