import crypto from 'crypto';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (fits safely within Vercel 4.5 MB request limit)
const CLOUDINARY_FOLDER = 'pixel-and-code/projects';

type AllowedImageExt = 'jpg' | 'jpeg' | 'png' | 'webp';

const ALLOWED_MIME: Record<string, AllowedImageExt> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
}

function detectImageTypeFromBytes(
  buf: Buffer
): { ext: AllowedImageExt; mime: string } | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

function getEnvTrimmed(key: string): string {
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

function resolveCloudinaryCredentials(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} {
  let cloudName = getEnvTrimmed('CLOUDINARY_CLOUD_NAME');
  let apiKey = getEnvTrimmed('CLOUDINARY_API_KEY');
  let apiSecret = getEnvTrimmed('CLOUDINARY_API_SECRET');

  // Optional fallback if only CLOUDINARY_URL (cloudinary://api_key:api_secret@cloud_name) is defined
  if (!cloudName || !apiKey || !apiSecret) {
    const rawUrl = getEnvTrimmed('CLOUDINARY_URL');
    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol === 'cloudinary:') {
          cloudName = cloudName || decodeURIComponent(parsed.hostname || '');
          apiKey = apiKey || decodeURIComponent(parsed.username || '');
          apiSecret = apiSecret || decodeURIComponent(parsed.password || '');
        }
      } catch {
        // Ignore invalid CLOUDINARY_URL format and validate missing fields below
      }
    }
  }

  const missing: string[] = [];
  if (!cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET');

  if (missing.length > 0) {
    const err = new Error(
      `Cloudinary credentials are missing in server environment variables: ${missing.join(', ')}. Configure them in Vercel Environment Variables and redeploy.`
    );
    (err as NodeJS.ErrnoException).code = 'CLOUDINARY_NOT_CONFIGURED';
    throw err;
  }

  return { cloudName, apiKey, apiSecret };
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  ext: string,
  publicId: string
): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret } = resolveCloudinaryCredentials();

  const timestamp = Math.floor(Date.now() / 1000);
  // Cloudinary requires signed parameters sorted alphabetically
  const paramsToSign = `folder=${CLOUDINARY_FOLDER}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash('sha1')
    .update(paramsToSign)
    .digest('hex');

  const form = new FormData();
  form.append(
    'file',
    new Blob([new Uint8Array(buffer)], { type: mimeType }),
    `${publicId}.${ext}`
  );
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', CLOUDINARY_FOLDER);
  form.append('public_id', publicId);
  form.append('signature', signature);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: 'POST',
        body: form,
        signal: controller.signal,
        cache: 'no-store',
      }
    );

    let json: {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      format?: string;
      error?: { message?: string };
    } = {};

    try {
      json = (await res.json()) as typeof json;
    } catch {
      // Non-JSON upstream error response
    }

    if (!res.ok || !json.secure_url) {
      const rawMessage =
        json?.error?.message || `Cloudinary upload failed (HTTP ${res.status})`;
      const isPermissionIssue =
        res.status === 403 ||
        rawMessage.toLowerCase().includes('missing permissions');

      const message = isPermissionIssue
        ? `Cloudinary rejected the upload (${rawMessage}). In Cloudinary Console -> Settings -> API Keys / Access Control, ensure the API key has upload ("create" / Admin) permission for this product environment.`
        : rawMessage;

      const err = new Error(message);
      (err as NodeJS.ErrnoException).code = isPermissionIssue
        ? 'CLOUDINARY_PERMISSION_DENIED'
        : 'CLOUDINARY_UPLOAD_FAILED';
      throw err;
    }

    return {
      secureUrl: json.secure_url,
      publicId: json.public_id || `${CLOUDINARY_FOLDER}/${publicId}`,
      width: typeof json.width === 'number' ? json.width : undefined,
      height: typeof json.height === 'number' ? json.height : undefined,
      format: typeof json.format === 'string' ? json.format : undefined,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Your admin session has expired. Please sign in again.',
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_FORM_DATA',
        error: 'Invalid upload request. Please select an image file and try again.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const fileEntry = formData.get('file');
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'MISSING_FILE',
        error: 'Please select an image file to upload.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (fileEntry.size <= 0) {
    return NextResponse.json(
      {
        ok: false,
        code: 'EMPTY_FILE',
        error: 'The selected image file is empty.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (fileEntry.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: 'FILE_TOO_LARGE',
        error: 'Image size must be 4 MB or smaller.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const extFromName = path.extname(fileEntry.name || '').toLowerCase().replace('.', '');
  const validNameExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extFromName);
  const validMime = Boolean(ALLOWED_MIME[fileEntry.type.toLowerCase()]);

  if (!validNameExt && !validMime) {
    return NextResponse.json(
      {
        ok: false,
        code: 'UNSUPPORTED_FORMAT',
        error: 'Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP file.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageTypeFromBytes(buffer);
  if (!detected) {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_IMAGE_DATA',
        error: 'Invalid or corrupted image file. Only valid JPG, JPEG, PNG, and WEBP images are allowed.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawSlug = formData.get('slug');
  const safeBase =
    typeof rawSlug === 'string'
      ? rawSlug
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 60)
      : '';
  const uniqueId = `${safeBase || 'project'}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const finalExt = extFromName === 'jpeg' ? 'jpeg' : detected.ext;

  try {
    const uploaded = await uploadToCloudinary(
      buffer,
      detected.mime,
      finalExt,
      uniqueId
    );
    return NextResponse.json(
      {
        ok: true,
        imageUrl: uploaded.secureUrl,
        secure_url: uploaded.secureUrl,
        publicId: uploaded.publicId,
        width: uploaded.width,
        height: uploaded.height,
        format: uploaded.format,
        storage: 'cloudinary',
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (cloudErr) {
    const code =
      cloudErr && typeof cloudErr === 'object' && 'code' in cloudErr
        ? String((cloudErr as { code?: unknown }).code || 'CLOUDINARY_UPLOAD_FAILED')
        : 'CLOUDINARY_UPLOAD_FAILED';
    const message =
      cloudErr instanceof Error
        ? cloudErr.message
        : 'Failed to upload image to Cloudinary.';

    console.error('[ProjectUpload] Cloudinary error:', { code, message });

    const status =
      code === 'CLOUDINARY_NOT_CONFIGURED'
        ? 500
        : code === 'CLOUDINARY_PERMISSION_DENIED'
          ? 403
          : 502;

    return NextResponse.json(
      {
        ok: false,
        code,
        error: message,
      },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
