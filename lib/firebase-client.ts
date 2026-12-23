'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

function cleanEnv(value: string | undefined): string {
  if (!value) return '';
  let trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const resolvedConfig = {
  ...firebaseConfig,
  apiKey:
    cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_API_KEY) ||
    cleanEnv(firebaseConfig.apiKey),
  authDomain: cleanEnv(firebaseConfig.authDomain),
  projectId: cleanEnv(firebaseConfig.projectId),
  storageBucket: cleanEnv(firebaseConfig.storageBucket),
  messagingSenderId: cleanEnv(firebaseConfig.messagingSenderId),
  appId: cleanEnv(firebaseConfig.appId),
};

const resolvedDatabaseId =
  cleanEnv(firebaseConfig.firestoreDatabaseId) || '(default)';

export const isFirebaseClientConfigured = Boolean(
  resolvedConfig.projectId && resolvedConfig.apiKey && resolvedConfig.appId
);

const app = getApps().length ? getApp() : initializeApp(resolvedConfig);

export const db =
  resolvedDatabaseId === '(default)'
    ? getFirestore(app)
    : getFirestore(app, resolvedDatabaseId);

export const auth: Auth | null = isFirebaseClientConfigured ? getAuth(app) : null;

export const ADMIN_AUTHORIZED_EMAIL = 'studio.pixelncode@gmail.com';
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
  login_hint: ADMIN_AUTHORIZED_EMAIL,
});
export const FIRESTORE_ENQUIRIES_COLLECTION = 'enquiries';

async function testConnection() {
  if (!isFirebaseClientConfigured) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined' && isFirebaseClientConfigured) {
  void testConnection();
}
