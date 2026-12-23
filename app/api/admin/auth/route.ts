import { NextRequest, NextResponse } from 'next/server';
import {
  clearAdminSessionCookie,
  clearFailedLogins,
  getAuthEnvDiagnostics,
  getClientIp,
  isRateLimited,
  recordFailedLogin,
  requireAdminAuth,
  setAdminSessionCookie,
  signAdminJwt,
  verifyAdminCredentials,
} from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      console.warn('[AdminAuth] Rate limit triggered for sign-in endpoint.');
      return NextResponse.json(
        { ok: false, error: 'Too many failed attempts. Please try again later.' },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: { email?: unknown; pin?: unknown };
    try {
      body = (await req.json()) as { email?: unknown; pin?: unknown };
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Invalid sign-in request.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const email = typeof body.email === 'string' ? body.email : '';
    const pin = typeof body.pin === 'string' ? body.pin : '';

    const verification = verifyAdminCredentials(email, pin);
    if (!verification.ok || !verification.user) {
      if (verification.reason === 'not_configured') {
        console.error(
          '[AdminAuth] Auth environment check failed:',
          getAuthEnvDiagnostics()
        );
        return NextResponse.json(
          {
            ok: false,
            error: 'Sign-in is temporarily unavailable. Please try again later.',
          },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }

      recordFailedLogin(ip);
      console.warn('[AdminAuth] Rejected sign-in attempt (invalid credentials).');
      return NextResponse.json(
        { ok: false, error: 'Incorrect email or access PIN.' },
        { status: 401, headers: NO_STORE_HEADERS }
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
      { headers: NO_STORE_HEADERS }
    );

    setAdminSessionCookie(response, req, jwt);
    return response;
  } catch (error) {
    console.error(
      '[AdminAuth] Login error:',
      error instanceof Error ? error.message : 'Unknown'
    );
    return NextResponse.json(
      { ok: false, error: 'Authentication failed.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function GET(req: NextRequest) {
  const diagnostics = getAuthEnvDiagnostics();
  if (!diagnostics.configured) {
    console.warn('[AdminAuth] Session check while auth env vars missing:', diagnostics);
  }

  const session = requireAdminAuth(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, authenticated: false },
      { status: 401, headers: NO_STORE_HEADERS }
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
    { headers: NO_STORE_HEADERS }
  );
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json(
    { ok: true, message: 'Signed out' },
    { headers: NO_STORE_HEADERS }
  );
  clearAdminSessionCookie(response, req);
  return response;
}
