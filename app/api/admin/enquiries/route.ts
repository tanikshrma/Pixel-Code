import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, verifyAdminSessionToken } from '@/lib/cms';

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

    return NextResponse.json({ ok: true, enquiries: results });
  } catch (error) {
    console.error('[AdminEnquiries] GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch enquiries' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status, internalNotes } = body;

    if (!id) {
      return NextResponse.json({ ok: false, error: 'Missing enquiry id' }, { status: 400 });
    }

    const enquiries = [...(data.enquiries || [])];
    const index = enquiries.findIndex((e) => e.id === id);

    if (index === -1) {
      return NextResponse.json({ ok: false, error: 'Enquiry not found' }, { status: 404 });
    }

    const current = enquiries[index];
    enquiries[index] = {
      ...current,
      status: status || current.status,
      internalNotes: internalNotes !== undefined ? internalNotes : current.internalNotes,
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
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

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
