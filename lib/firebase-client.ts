'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Always pass the provisioned named database ID (never default to '(default)')
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const ADMIN_AUTHORIZED_EMAIL = 'studio.pixelncode@gmail.com';
googleProvider.setCustomParameters({
  prompt: 'select_account',
  login_hint: ADMIN_AUTHORIZED_EMAIL,
});
export const FIRESTORE_ENQUIRIES_COLLECTION = 'enquiries';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}
