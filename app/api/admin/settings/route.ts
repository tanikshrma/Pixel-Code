import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsGlobalSettings } from '@/lib/cms';
import { getSmtpStatus } from '@/lib/email-service';
import { requireAdminAuth } from '@/lib/admin-auth';
import {
  normalizeGlobalSettings,
  validateGlobalSettings,
} from '@/lib/settings-schema';
import {
  getSettingsFromFirestoreRest,
  upsertSettingsInFirestoreRest,
} from '@/lib/firestore-rest';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };
const READ_ONLY_FS_CODES = new Set(['EROFS', 'EACCES', 'EPERM']);

function getErrorCode(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export async function GET(req: NextRequest) {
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

  try {
    const data = await getCmsData();
    let settings = normalizeGlobalSettings(data.settings);
    let source: 'disk' | 'firestore' = 'disk';

    const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
    if (firebaseIdToken) {
      try {
        const fsSettings = await getSettingsFromFirestoreRest(
          firebaseIdToken,
          settings
        );
        if (fsSettings) {
          settings = fsSettings;
          source = 'firestore';
        }
      } catch (fsErr) {
        console.warn('[AdminSettings] Firestore GET fallback to disk:', {
          code: getErrorCode(fsErr) || 'UNKNOWN',
          message: fsErr instanceof Error ? fsErr.message : String(fsErr),
        });
      }
    }

    return NextResponse.json(
      {
        ok: true,
        settings,
        source,
        emailDelivery: getSmtpStatus(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminSettings] GET error:', error);
    return NextResponse.json(
      {
        ok: false,
        code: 'SETTINGS_LOAD_FAILED',
        error: 'Failed to load studio settings from storage.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(req: NextRequest) {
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

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_JSON',
        error: 'Invalid settings payload. Please refresh and try again.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_PAYLOAD',
        error: 'Settings payload must be a valid JSON object.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();
    const body = rawBody as Partial<CmsGlobalSettings>;
    const nextSettings = normalizeGlobalSettings(body, data.settings);

    const validation = validateGlobalSettings(nextSettings);
    if (!validation.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          error: validation.error,
          fieldErrors: validation.fieldErrors,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    data.settings = nextSettings;

    let diskSaved = false;
    let diskReadOnly = false;
    let diskErrorMessage = '';

    try {
      await saveCmsData(data);
      diskSaved = true;
    } catch (diskErr) {
      const code = getErrorCode(diskErr);
      if (code && READ_ONLY_FS_CODES.has(code)) {
        diskReadOnly = true;
      } else {
        diskErrorMessage =
          diskErr instanceof Error ? diskErr.message : String(diskErr);
        console.error('[AdminSettings] Disk save error:', diskErr);
      }
    }

    const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
    let firestoreSaved = false;
    let firestoreErrorCode = '';
    let firestoreErrorMessage = '';

    if (firebaseIdToken) {
      try {
        await upsertSettingsInFirestoreRest(nextSettings, firebaseIdToken);
        firestoreSaved = true;
      } catch (fsErr) {
        firestoreErrorCode = getErrorCode(fsErr) || 'FIRESTORE_WRITE_FAILED';
        firestoreErrorMessage =
          fsErr instanceof Error ? fsErr.message : String(fsErr);
        console.error('[AdminSettings] Firestore save error:', {
          code: firestoreErrorCode,
          message: firestoreErrorMessage,
        });
      }
    }

    if (firestoreSaved || diskSaved) {
      const persistence =
        firestoreSaved && diskSaved
          ? 'both'
          : firestoreSaved
            ? 'firestore'
            : 'disk';
      return NextResponse.json(
        {
          ok: true,
          settings: nextSettings,
          persistence,
          message: firestoreSaved
            ? 'Settings saved and synced to Firestore.'
            : 'Settings saved.',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorCode === 'FIRESTORE_PERMISSION_DENIED') {
      return NextResponse.json(
        {
          ok: false,
          code: 'FIRESTORE_PERMISSION_DENIED',
          error:
            'Firestore rejected saving settings. Please publish the updated firestore.rules (including /settings/{settingId}) in Firebase Console.',
        },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorCode === 'FIRESTORE_UNAUTHORIZED') {
      return NextResponse.json(
        {
          ok: false,
          code: 'FIRESTORE_UNAUTHORIZED',
          error:
            'Google Cloud Sync session expired. Please reconnect Google Cloud Sync and try again.',
        },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorMessage) {
      return NextResponse.json(
        {
          ok: false,
          code: firestoreErrorCode || 'FIRESTORE_WRITE_FAILED',
          error: `Could not save settings to Firestore: ${firestoreErrorMessage}`,
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    if (diskReadOnly && !firebaseIdToken) {
      return NextResponse.json(
        {
          ok: false,
          code: 'CLOUD_SYNC_REQUIRED',
          error:
            'Server storage is read-only in production. Click "Connect Google" above to save Settings & SEO to Firestore.',
        },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: 'SETTINGS_SAVE_FAILED',
        error:
          diskErrorMessage || 'Could not persist settings to server storage.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminSettings] PUT error:', error);
    return NextResponse.json(
      {
        ok: false,
        code: 'SETTINGS_UPDATE_ERROR',
        error:
          error instanceof Error
            ? `Failed to update settings: ${error.message}`
            : 'Failed to update settings due to an unexpected server error.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
