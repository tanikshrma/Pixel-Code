import { NextRequest, NextResponse } from 'next/server';
import {
  getCmsData,
  generateAdminSessionToken,
  verifyAdminSessionToken,
} from '@/lib/cms';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || '').trim().toLowerCase();
    const pin = (body.pin || '').trim();

    const data = await getCmsData();
    const admin = data.adminUser;

    const emailMatches =
      email === admin.email.toLowerCase() || email === 'admin';
    const pinMatches = pin === admin.pin;

    if (!emailMatches || !pinMatches) {
      return NextResponse.json(
        { ok: false, error: 'Invalid admin credentials or PIN.' },
        { status: 401 }
      );
    }

    const token = generateAdminSessionToken(admin.email, admin.tokenSecret);

    const response = NextResponse.json({
      ok: true,
      token,
      user: {
        email: admin.email,
        name: admin.name,
      },
    });

    response.cookies.set('pxc_admin_token', token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error('[AdminAuth] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Authentication failed.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const cookieToken = req.cookies.get('pxc_admin_token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    const data = await getCmsData();
    const isValid = verifyAdminSessionToken(token, data.adminUser.tokenSecret);

    if (!isValid) {
      return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      ok: true,
      authenticated: true,
      user: {
        email: data.adminUser.email,
        name: data.adminUser.name,
      },
    });
  } catch (err) {
    return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
  }
}
