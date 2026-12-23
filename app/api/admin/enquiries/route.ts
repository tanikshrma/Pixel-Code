import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type EnquiryStatus } from '@/lib/cms';
import { requireAdminAuth } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const ALLOWED_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
];

export async function GET(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const data = await getCmsData();

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').toLowerCase().trim();
    const status = searchParams.get('status') || '';
    const service = searchParams.get('service') || '';

    let results = data.enquiries || [];

    if (status && status !== 'All') {
      results = results.filter((e) => e.status === status);
    }

    if (service && service !== 'All') {
      results = results.filter((e) => e.projectType === service);
    }

    if (q) {
      results = results.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.phone.toLowerCase().includes(q) ||
          (e.businessName && e.businessName.toLowerCase().includes(q)) ||
          e.projectDetails.toLowerCase().includes(q)
      );
    }

    return NextResponse.json(
      { ok: true, enquiries: results },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[AdminEnquiries] GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch enquiries' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const data = await getCmsData();
    const body = await req.json();
    const { id, status, internalNotes } = body;

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ ok: false, error: 'Missing enquiry id' }, { status: 400 });
    }

    if (status !== undefined && !ALLOWED_STATUSES.includes(status as EnquiryStatus)) {
      return NextResponse.json({ ok: false, error: 'Invalid status value' }, { status: 400 });
    }

    const enquiries = [...(data.enquiries || [])];
    const index = enquiries.findIndex((e) => e.id === id);

    if (index === -1) {
      return NextResponse.json({ ok: false, error: 'Enquiry not found' }, { status: 404 });
    }

    const current = enquiries[index];
    enquiries[index] = {
      ...current,
      status: status !== undefined ? (status as EnquiryStatus) : current.status,
      internalNotes:
        typeof internalNotes === 'string'
          ? internalNotes.slice(0, 5000)
          : current.internalNotes,
      updatedAt: new Date().toISOString(),
    };

    data.enquiries = enquiries;
    await saveCmsData(data);

    return NextResponse.json({ ok: true, enquiry: enquiries[index] });
  } catch (error) {
    console.error('[AdminEnquiries] PATCH error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to update enquiry' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const data = await getCmsData();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ ok: false, error: 'Missing enquiry id' }, { status: 400 });
    }

    data.enquiries = (data.enquiries || []).filter((e) => e.id !== id);
    await saveCmsData(data);

    return NextResponse.json({ ok: true, message: 'Enquiry deleted' });
  } catch (error) {
    console.error('[AdminEnquiries] DELETE error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to delete enquiry' }, { status: 500 });
  }
}
