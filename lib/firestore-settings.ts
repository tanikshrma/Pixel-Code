'use client';

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase-client';
import { handleFirestoreError, OperationType } from './firestore-errors';
import type { CmsGlobalSettings } from './cms';
import { normalizeGlobalSettings } from './settings-schema';

export const FIRESTORE_SETTINGS_COLLECTION = 'settings';
export const FIRESTORE_SETTINGS_DOC_ID = 'global';

export async function getSettingsFromFirestore(
  fallback?: CmsGlobalSettings
): Promise<CmsGlobalSettings | null> {
  const path = `${FIRESTORE_SETTINGS_COLLECTION}/${FIRESTORE_SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(
      doc(db, FIRESTORE_SETTINGS_COLLECTION, FIRESTORE_SETTINGS_DOC_ID)
    );
    if (!snap.exists()) {
      return null;
    }
    const raw = snap.data() as Partial<CmsGlobalSettings>;
    return normalizeGlobalSettings(raw, fallback);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSettingsToFirestore(
  settings: CmsGlobalSettings
): Promise<CmsGlobalSettings> {
  const path = `${FIRESTORE_SETTINGS_COLLECTION}/${FIRESTORE_SETTINGS_DOC_ID}`;
  const normalized = normalizeGlobalSettings(settings);
  try {
    await setDoc(
      doc(db, FIRESTORE_SETTINGS_COLLECTION, FIRESTORE_SETTINGS_DOC_ID),
      {
        ...normalized,
        updatedAt: serverTimestamp(),
      }
    );
    return normalized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
