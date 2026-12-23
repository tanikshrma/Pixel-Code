import { NextRequest, NextResponse } from 'next/server';
import {
  clearAdminSessionCookie,
  clearFailedLogins,
  getClientIp,
  isRateLimited,
  recordFailedLogin,
  requireAdminAuth,
  setAdminSessionCookie,
  signAdminJwt,
  verifyAdminCredentials,
} from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: 'Too many failed attempts. Please try again later.' },
        { status: 429, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const body = (await req.json()) as { email?: unknown; pin?: unknown };
    const email = typeof body.email === 'string' ? body.email : '';
    const pin = typeof body.pin === 'string' ? body.pin : '';

    const verification = verifyAdminCredentials(email, pin);
    if (!verification.ok || !verification.user) {
      if (verification.reason === 'not_configured') {
        console.error(
          '[AdminAuth] Missing server environment variables: set ADMIN_EMAIL, ADMIN_PIN, and JWT_SECRET.'
        );
        return NextResponse.json(
          {
            ok: false,
            error: 'Sign-in is temporarily unavailable. Please try again later.',
          },
          { status: 503, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      recordFailedLogin(ip);
      return NextResponse.json(
        { ok: false, error: 'Incorrect email or access PIN.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    clearFailedLogins(ip);
    const jwt = signAdminJwt(verification.user);

    const response = NextResponse.json(
      {
        ok: true,
        user: {
          email: verification.user.email,
          name: verification.user.name,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );

    setAdminSessionCookie(response, req, jwt);
    return response;
  } catch (error) {
    console.error('[AdminAuth] Login error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json(
      { ok: false, error: 'Authentication failed.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function GET(req: NextRequest) {
  const session = requireAdminAuth(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, authenticated: false },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      authenticated: true,
      user: {
        email: session.sub,
        name: session.name,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json(
    { ok: true, message: 'Signed out' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  clearAdminSessionCookie(response, req);
  return response;
}
