import crypto from 'crypto';
import firebaseConfig from '../firebase-applet-config.json';
import type { EnquiryPayload } from './studio-config';
import type { CmsGlobalSettings } from './cms';
import { normalizeGlobalSettings } from './settings-schema';

export const ENQUIRIES_COLLECTION = 'enquiries';
export const SETTINGS_COLLECTION = 'settings';
export const SETTINGS_DOC_ID = 'global';

interface FirestoreRestConfig {
  projectId: string;
  databaseId: string;
  apiKey: string;
}

function readEnv(key: string): string {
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

export function getFirestoreRestConfig(): FirestoreRestConfig {
  return {
    projectId: readEnv('FIREBASE_PROJECT_ID') || firebaseConfig.projectId,
    databaseId:
      readEnv('FIREBASE_DATABASE_ID') || firebaseConfig.firestoreDatabaseId || '(default)',
    apiKey:
      readEnv('FIREBASE_API_KEY') ||
      readEnv('NEXT_PUBLIC_FIREBASE_API_KEY') ||
      firebaseConfig.apiKey,
  };
}

export function generateEnquiryId(): string {
  const rand = crypto.randomBytes(4).toString('hex');
  return `enq-${Date.now()}-${rand}`;
}

/**
 * Inserts a new enquiry document directly into Firestore via the v1 REST API commit endpoint.
 * Uses server-side REQUEST_TIME transforms so Firestore security rules verify createdAt and
 * updatedAt strictly against request.time. Works on serverless hosts (e.g., Vercel) where the
 * local filesystem is read-only.
 */
export async function createEnquiryInFirestore(
  payload: EnquiryPayload
): Promise<{ id: string; databaseId: string; projectId: string }> {
  const { projectId, databaseId, apiKey } = getFirestoreRestConfig();
  if (!projectId) {
    throw new Error('Firestore configuration is missing (projectId).');
  }

  const id = generateEnquiryId();
  const documentName = `projects/${projectId}/databases/${databaseId}/documents/${ENQUIRIES_COLLECTION}/${id}`;
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents:commit`;
  const url = apiKey ? `${baseUrl}?key=${encodeURIComponent(apiKey)}` : baseUrl;

  const body = {
    writes: [
      {
        update: {
          name: documentName,
          fields: {
            id: { stringValue: id },
            name: { stringValue: payload.name },
            email: { stringValue: payload.email },
            phone: { stringValue: payload.phone },
            businessName: { stringValue: payload.businessName || '' },
            projectType: { stringValue: payload.projectType },
            budgetRange: { stringValue: payload.budgetRange },
            projectDetails: { stringValue: payload.projectDetails },
            status: { stringValue: 'New' },
            internalNotes: { stringValue: '' },
          },
        },
        updateTransforms: [
          { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
        ],
        currentDocument: { exists: false },
      },
    ],
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as {
          error?: { status?: string; message?: string };
        };
        if (errJson?.error) {
          detail = `${errJson.error.status || res.status}: ${errJson.error.message || 'Write rejected'}`;
        }
      } catch {
        // leave HTTP status summary
      }
      const err = new Error(`Firestore enquiry insert failed (${detail})`);
      (err as NodeJS.ErrnoException).code = `FIRESTORE_${res.status}`;
      throw err;
    }

    return { id, databaseId, projectId };
  } finally {
    clearTimeout(timeout);
  }
}

interface FirestoreFieldValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  mapValue?: {
    fields?: Record<string, FirestoreFieldValue>;
  };
}

function readFsString(
  fields: Record<string, FirestoreFieldValue> | undefined,
  key: string
): string | undefined {
  const val = fields?.[key]?.stringValue;
  return typeof val === 'string' ? val : undefined;
}

function readFsInt(
  fields: Record<string, FirestoreFieldValue> | undefined,
  key: string
): number | undefined {
  const raw = fields?.[key]?.integerValue;
  if (typeof raw === 'string') {
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  const dbl = fields?.[key]?.doubleValue;
  return typeof dbl === 'number' && Number.isFinite(dbl) ? Math.trunc(dbl) : undefined;
}

/**
 * Fetches settings/global from Firestore via REST using the verified admin's Firebase ID token.
 * Returns null if the document has not been created yet (404).
 */
export async function getSettingsFromFirestoreRest(
  firebaseIdToken: string,
  fallback?: CmsGlobalSettings
): Promise<CmsGlobalSettings | null> {
  const { projectId, databaseId, apiKey } = getFirestoreRestConfig();
  if (!projectId || !firebaseIdToken) {
    return null;
  }

  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents/${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  const url = apiKey ? `${baseUrl}?key=${encodeURIComponent(apiKey)}` : baseUrl;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      let statusLabel = `HTTP_${res.status}`;
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as {
          error?: { status?: string; message?: string };
        };
        if (errJson?.error) {
          statusLabel = errJson.error.status || statusLabel;
          detail = errJson.error.message || detail;
        }
      } catch {
        // ignore JSON parse failure
      }
      const err = new Error(`Firestore settings read failed (${statusLabel}: ${detail})`);
      (err as NodeJS.ErrnoException).code =
        res.status === 403 || statusLabel === 'PERMISSION_DENIED'
          ? 'FIRESTORE_PERMISSION_DENIED'
          : `FIRESTORE_${res.status}`;
      throw err;
    }

    const docJson = (await res.json()) as {
      fields?: Record<string, FirestoreFieldValue>;
    };
    const fields = docJson.fields;
    if (!fields) {
      return null;
    }

    const headerFields = fields.header?.mapValue?.fields;
    const footerFields = fields.footer?.mapValue?.fields;
    const seoFields = fields.seo?.mapValue?.fields;

    const rawSettings: Partial<CmsGlobalSettings> = {
      siteName: readFsString(fields, 'siteName'),
      tagline: readFsString(fields, 'tagline'),
      siteUrl: readFsString(fields, 'siteUrl'),
      phoneDisplay: readFsString(fields, 'phoneDisplay'),
      phoneTel: readFsString(fields, 'phoneTel'),
      email: readFsString(fields, 'email'),
      instagramUrl: readFsString(fields, 'instagramUrl'),
      facebookUrl: readFsString(fields, 'facebookUrl'),
      copyrightYear: readFsInt(fields, 'copyrightYear'),
      header: {
        ctaText: readFsString(headerFields, 'ctaText') ?? '',
        ctaLink: readFsString(headerFields, 'ctaLink') ?? '',
        tagline: readFsString(headerFields, 'tagline') ?? '',
      },
      footer: {
        description: readFsString(footerFields, 'description') ?? '',
        copyright: readFsString(footerFields, 'copyright') ?? '',
      },
      seo: {
        defaultTitle: readFsString(seoFields, 'defaultTitle') ?? '',
        titleTemplate: readFsString(seoFields, 'titleTemplate') ?? '',
        defaultDescription: readFsString(seoFields, 'defaultDescription') ?? '',
        ogImage: readFsString(seoFields, 'ogImage') ?? '',
      },
    };

    return normalizeGlobalSettings(rawSettings, fallback);
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Persists settings/global into Firestore via REST commit with server-side REQUEST_TIME.
 */
export async function upsertSettingsInFirestoreRest(
  settings: CmsGlobalSettings,
  firebaseIdToken: string
): Promise<CmsGlobalSettings> {
  const { projectId, databaseId, apiKey } = getFirestoreRestConfig();
  if (!projectId) {
    throw new Error('Firestore configuration is missing (projectId).');
  }
  if (!firebaseIdToken) {
    const err = new Error('Google Cloud Sync authentication token is missing.');
    (err as NodeJS.ErrnoException).code = 'FIRESTORE_AUTH_REQUIRED';
    throw err;
  }

  const normalized = normalizeGlobalSettings(settings);
  const documentName = `projects/${projectId}/databases/${databaseId}/documents/${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents:commit`;
  const url = apiKey ? `${baseUrl}?key=${encodeURIComponent(apiKey)}` : baseUrl;

  const body = {
    writes: [
      {
        update: {
          name: documentName,
          fields: {
            siteName: { stringValue: normalized.siteName },
            tagline: { stringValue: normalized.tagline },
            siteUrl: { stringValue: normalized.siteUrl },
            phoneDisplay: { stringValue: normalized.phoneDisplay },
            phoneTel: { stringValue: normalized.phoneTel },
            email: { stringValue: normalized.email },
            instagramUrl: { stringValue: normalized.instagramUrl },
            facebookUrl: { stringValue: normalized.facebookUrl },
            copyrightYear: { integerValue: String(normalized.copyrightYear) },
            header: {
              mapValue: {
                fields: {
                  ctaText: { stringValue: normalized.header.ctaText },
                  ctaLink: { stringValue: normalized.header.ctaLink },
                  tagline: { stringValue: normalized.header.tagline },
                },
              },
            },
            footer: {
              mapValue: {
                fields: {
                  description: { stringValue: normalized.footer.description },
                  copyright: { stringValue: normalized.footer.copyright },
                },
              },
            },
            seo: {
              mapValue: {
                fields: {
                  defaultTitle: { stringValue: normalized.seo.defaultTitle },
                  titleTemplate: { stringValue: normalized.seo.titleTemplate },
                  defaultDescription: {
                    stringValue: normalized.seo.defaultDescription,
                  },
                  ogImage: { stringValue: normalized.seo.ogImage },
                },
              },
            },
          },
        },
        updateTransforms: [
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
        ],
      },
    ],
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!res.ok) {
      let statusLabel = `HTTP_${res.status}`;
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as {
          error?: { status?: string; message?: string };
        };
        if (errJson?.error) {
          statusLabel = errJson.error.status || statusLabel;
          detail = errJson.error.message || detail;
        }
      } catch {
        // leave HTTP summary
      }
      const err = new Error(`Firestore settings update failed (${statusLabel}: ${detail})`);
      (err as NodeJS.ErrnoException).code =
        res.status === 403 || statusLabel === 'PERMISSION_DENIED'
          ? 'FIRESTORE_PERMISSION_DENIED'
          : res.status === 401
            ? 'FIRESTORE_UNAUTHORIZED'
            : `FIRESTORE_${res.status}`;
      throw err;
    }

    return normalized;
  } finally {
    clearTimeout(timeout);
  }
}

