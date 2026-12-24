import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';
import { uploadProjectImageToFirebaseStorageRest } from '@/lib/firestore-rest';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const READ_ONLY_FS_CODES = new Set(['EROFS', 'EACCES', 'EPERM']);

type AllowedImageExt = 'jpg' | 'jpeg' | 'png' | 'webp';

const ALLOWED_MIME: Record<string, AllowedImageExt> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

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
  return typeof raw === 'string' ? raw.trim() : '';
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  publicId: string
): Promise<string | null> {
  const cloudName = getEnvTrimmed('CLOUDINARY_CLOUD_NAME');
  const apiKey = getEnvTrimmed('CLOUDINARY_API_KEY');
  const apiSecret = getEnvTrimmed('CLOUDINARY_API_SECRET');

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'pixel-and-code/projects';
  const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash('sha1')
    .update(paramsToSign)
    .digest('hex');

  const form = new FormData();
  form.append(
    'file',
    new Blob([new Uint8Array(buffer)], { type: mimeType }),
    `${publicId}`
  );
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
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

    const json = (await res.json()) as {
      secure_url?: string;
      error?: { message?: string };
    };

    if (!res.ok || !json.secure_url) {
      throw new Error(
        json?.error?.message || `Cloudinary upload failed (HTTP ${res.status})`
      );
    }

    return json.secure_url;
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
        error: 'Image size must be 5 MB or smaller.',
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
  const filename = `${uniqueId}.${finalExt}`;

  // 1. Cloudinary (if configured in server environment)
  try {
    const cloudinaryUrl = await uploadToCloudinary(buffer, detected.mime, uniqueId);
    if (cloudinaryUrl) {
      return NextResponse.json(
        { ok: true, imageUrl: cloudinaryUrl, storage: 'cloudinary' },
        { headers: NO_STORE_HEADERS }
      );
    }
  } catch (cloudErr) {
    console.error('[ProjectUpload] Cloudinary error:', cloudErr);
    return NextResponse.json(
      {
        ok: false,
        code: 'CLOUDINARY_UPLOAD_FAILED',
        error:
          cloudErr instanceof Error
            ? cloudErr.message
            : 'Failed to upload image to Cloudinary.',
      },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }

  // 2. Firebase Storage (when authenticated via Google Cloud Sync)
  const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
  let storageError: { code?: string; message?: string } | null = null;

  if (firebaseIdToken) {
    try {
      const firebaseUrl = await uploadProjectImageToFirebaseStorageRest(
        buffer,
        filename,
        detected.mime,
        firebaseIdToken
      );
      return NextResponse.json(
        { ok: true, imageUrl: firebaseUrl, storage: 'firebase_storage' },
        { headers: NO_STORE_HEADERS }
      );
    } catch (fbErr) {
      const code =
        fbErr && typeof fbErr === 'object' && 'code' in fbErr
          ? String((fbErr as { code?: unknown }).code || '')
          : '';
      storageError = {
        code,
        message: fbErr instanceof Error ? fbErr.message : String(fbErr),
      };
      console.warn('[ProjectUpload] Firebase Storage upload skipped/failed:', storageError);
    }
  }

  // 3. Local writable filesystem fallback (/public/images/uploads/<filename>)
  try {
    const uploadsDir = path.resolve(process.cwd(), 'public', 'images', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const resolvedTarget = path.resolve(uploadsDir, filename);
    if (!resolvedTarget.startsWith(uploadsDir + path.sep)) {
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID_FILENAME',
          error: 'Could not generate a safe destination filename.',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    fs.writeFileSync(resolvedTarget, buffer);
    return NextResponse.json(
      {
        ok: true,
        imageUrl: `/images/uploads/${filename}`,
        storage: 'local',
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (diskErr) {
    const fsCode =
      diskErr && typeof diskErr === 'object' && 'code' in diskErr
        ? String((diskErr as NodeJS.ErrnoException).code || '')
        : '';

    if (storageError) {
      return NextResponse.json(
        {
          ok: false,
          code: storageError.code || 'STORAGE_UPLOAD_FAILED',
          error:
            storageError.code === 'STORAGE_PERMISSION_DENIED'
              ? 'Firebase Storage rejected this upload. Enable Firebase Storage and allow verified admin uploads in Storage Rules for project pixelncode-a6a48 (or configure Cloudinary env vars).'
              : storageError.message || 'Failed to upload image to Firebase Storage.',
        },
        { status: storageError.code === 'STORAGE_PERMISSION_DENIED' ? 403 : 502, headers: NO_STORE_HEADERS }
      );
    }

    if (READ_ONLY_FS_CODES.has(fsCode) && !firebaseIdToken) {
      return NextResponse.json(
        {
          ok: false,
          code: 'CLOUD_STORAGE_REQUIRED',
          error:
            'Production storage is read-only. Click "Connect Google" above to upload images to Firebase Storage, or configure Cloudinary environment variables.',
        },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    console.error('[ProjectUpload] Disk write error:', diskErr);
    return NextResponse.json(
      {
        ok: false,
        code: 'UPLOAD_FAILED',
        error: 'Could not store the uploaded image. Please try again.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
