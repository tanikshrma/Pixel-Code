import crypto from 'crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'pxc_admin_session';
const TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days
const MAX_FAILED_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export interface AdminSessionPayload {
  sub: string;
  name: string;
  role: 'admin';
  iat: number;
  exp: number;
}

export interface AdminCredentialsConfig {
  email: string;
  pin: string;
  name: string;
  configured: boolean;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForAuth = globalThis as unknown as {
  __pxcJwtFallbackSecret?: string;
  __pxcJwtFallbackWarned?: boolean;
  __pxcLoginAttempts?: Map<string, RateLimitEntry>;
};

function readServerEnv(key: string): string {
  const raw = process.env[key];
  if (typeof raw !== 'string') return '';
  let value = raw.trim();
  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

export interface AuthEnvDiagnostics {
  configured: boolean;
  hasAdminEmail: boolean;
  hasAdminPin: boolean;
  hasJwtSecret: boolean;
  jwtSecretLengthOk: boolean;
  missingKeys: string[];
}

export function getAuthEnvDiagnostics(): AuthEnvDiagnostics {
  const email = readServerEnv('ADMIN_EMAIL');
  const pin = readServerEnv('ADMIN_PIN');
  const jwtSecret = readServerEnv('JWT_SECRET');
  const missingKeys: string[] = [];
  if (!email) missingKeys.push('ADMIN_EMAIL');
  if (!pin) missingKeys.push('ADMIN_PIN');
  if (!jwtSecret) missingKeys.push('JWT_SECRET');

  return {
    configured: Boolean(email && pin),
    hasAdminEmail: Boolean(email),
    hasAdminPin: Boolean(pin),
    hasJwtSecret: Boolean(jwtSecret),
    jwtSecretLengthOk: jwtSecret.length >= 16,
    missingKeys,
  };
}

function getJwtSecret(): string {
  const fromEnv = readServerEnv('JWT_SECRET');
  if (fromEnv.length >= 16) {
    return fromEnv;
  }
  // Ephemeral in-memory fallback so preview never falls back to a hardcoded string
  if (!globalForAuth.__pxcJwtFallbackSecret) {
    globalForAuth.__pxcJwtFallbackSecret = crypto.randomBytes(32).toString('base64url');
  }
  if (!globalForAuth.__pxcJwtFallbackWarned) {
    globalForAuth.__pxcJwtFallbackWarned = true;
    console.warn(
      '[AdminAuth] JWT_SECRET is missing or shorter than 16 characters; using an ephemeral in-memory signing secret until JWT_SECRET is configured.'
    );
  }
  return globalForAuth.__pxcJwtFallbackSecret;
}

export function getAdminConfig(): AdminCredentialsConfig {
  const email = readServerEnv('ADMIN_EMAIL').toLowerCase();
  const pin = readServerEnv('ADMIN_PIN');
  const name = readServerEnv('ADMIN_NAME') || 'Tanik Sharma';
  return {
    email,
    pin,
    name,
    configured: Boolean(email && pin),
  };
}

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeEquals(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

export function verifyAdminCredentials(inputEmail: string, inputPin: string): {
  ok: boolean;
  reason?: 'not_configured' | 'invalid';
  user?: { email: string; name: string };
} {
  const cfg = getAdminConfig();
  if (!cfg.configured) {
    return { ok: false, reason: 'not_configured' };
  }

  const normalizedEmail = (inputEmail || '').trim().toLowerCase();
  const normalizedPin = (inputPin || '').trim();

  if (!normalizedEmail || !normalizedPin) {
    return { ok: false, reason: 'invalid' };
  }

  const emailOk = timingSafeEquals(normalizedEmail, cfg.email);
  const pinOk = timingSafeEquals(normalizedPin, cfg.pin);

  if (!emailOk || !pinOk) {
    return { ok: false, reason: 'invalid' };
  }

  return {
    ok: true,
    user: {
      email: cfg.email,
      name: cfg.name,
    },
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url');
}

function signSegment(unsignedToken: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(unsignedToken).digest('base64url');
}

export function signAdminJwt(user: { email: string; name: string }): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: AdminSessionPayload = {
    sub: user.email.trim().toLowerCase(),
    name: user.name,
    role: 'admin',
    iat: nowSec,
    exp: nowSec + TOKEN_MAX_AGE_SECONDS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const unsigned = `${header}.${encodedPayload}`;
  const signature = signSegment(unsigned, getJwtSecret());
  return `${unsigned}.${signature}`;
}

export function verifyAdminJwt(token: string | null | undefined): AdminSessionPayload | null {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, signatureB64] = parts;
  if (!headerB64 || !payloadB64 || !signatureB64) return null;

  try {
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg?: string;
      typ?: string;
    };
    if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;

    const unsigned = `${headerB64}.${payloadB64}`;
    const expectedSig = signSegment(unsigned, getJwtSecret());

    const sigBuf = Buffer.from(signatureB64, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as AdminSessionPayload;

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.role !== 'admin' ||
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec
    ) {
      return null;
    }

    const cfg = getAdminConfig();
    if (!cfg.configured || payload.sub !== cfg.email) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function isHttpsRequest(req: NextRequest): boolean {
  const forwardedProto = req.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === 'https';
  return req.nextUrl.protocol === 'https:';
}

export function setAdminSessionCookie(
  res: NextResponse,
  req: NextRequest,
  jwtToken: string
): void {
  const secure = isHttpsRequest(req);
  const attributes = secure
    ? `Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${TOKEN_MAX_AGE_SECONDS}`
    : `Path=/; HttpOnly; SameSite=Lax; Max-Age=${TOKEN_MAX_AGE_SECONDS}`;
  res.headers.append('Set-Cookie', `${ADMIN_COOKIE_NAME}=${jwtToken}; ${attributes}`);
  res.headers.set('Cache-Control', 'no-store');
}

export function clearAdminSessionCookie(res: NextResponse, req: NextRequest): void {
  const secure = isHttpsRequest(req);
  const attributes = secure
    ? 'Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0'
    : 'Path=/; HttpOnly; SameSite=Lax; Max-Age=0';
  res.headers.append('Set-Cookie', `${ADMIN_COOKIE_NAME}=; ${attributes}`);
  res.headers.set('Cache-Control', 'no-store');
}

function verifyCsrfProtection(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  // Custom header cannot be set cross-origin without explicit CORS approval
  if (req.headers.get('x-requested-with') === 'XMLHttpRequest') {
    return true;
  }

  const origin = req.headers.get('origin');
  if (!origin) return false;

  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (!host) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host;
  } catch {
    return false;
  }
}

export function requireAdminAuth(req: NextRequest): AdminSessionPayload | null {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifyAdminJwt(token);
  if (!session) return null;

  if (!verifyCsrfProtection(req)) {
    return null;
  }

  return session;
}

function getRateLimitStore(): Map<string, RateLimitEntry> {
  if (!globalForAuth.__pxcLoginAttempts) {
    globalForAuth.__pxcLoginAttempts = new Map();
  }
  return globalForAuth.__pxcLoginAttempts;
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export function isRateLimited(ip: string): boolean {
  const store = getRateLimitStore();
  const entry = store.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    store.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

export function recordFailedLogin(ip: string): void {
  const store = getRateLimitStore();
  const now = Date.now();
  const existing = store.get(ip);
  if (!existing || now > existing.resetAt) {
    store.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    store.set(ip, { count: existing.count + 1, resetAt: existing.resetAt });
  }
}

export function clearFailedLogins(ip: string): void {
  getRateLimitStore().delete(ip);
}
