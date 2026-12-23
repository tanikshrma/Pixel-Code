import crypto from 'crypto';
import firebaseConfig from '../firebase-applet-config.json';
import type { EnquiryPayload } from './studio-config';

export const ENQUIRIES_COLLECTION = 'enquiries';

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
