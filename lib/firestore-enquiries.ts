'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, FIRESTORE_ENQUIRIES_COLLECTION } from './firebase-client';
import { handleFirestoreError, OperationType } from './firestore-errors';
import type { CmsEnquiry, EnquiryStatus } from './cms';

function toIsoString(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function listEnquiriesFromFirestore(): Promise<CmsEnquiry[]> {
  const path = FIRESTORE_ENQUIRIES_COLLECTION;
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        name: typeof data.name === 'string' ? data.name : '',
        email: typeof data.email === 'string' ? data.email : '',
        phone: typeof data.phone === 'string' ? data.phone : '',
        businessName: typeof data.businessName === 'string' ? data.businessName : '',
        projectType: typeof data.projectType === 'string' ? data.projectType : '',
        budgetRange: typeof data.budgetRange === 'string' ? data.budgetRange : '',
        projectDetails: typeof data.projectDetails === 'string' ? data.projectDetails : '',
        status: (typeof data.status === 'string' ? data.status : 'New') as EnquiryStatus,
        internalNotes: typeof data.internalNotes === 'string' ? data.internalNotes : '',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryInFirestore(
  id: string,
  updates: { status?: EnquiryStatus; internalNotes?: string }
): Promise<void> {
  const path = `${FIRESTORE_ENQUIRIES_COLLECTION}/${id}`;
  try {
    const patch: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.status !== undefined) {
      patch.status = updates.status;
    }
    if (updates.internalNotes !== undefined) {
      patch.internalNotes = updates.internalNotes.slice(0, 5000);
    }
    await updateDoc(doc(db, FIRESTORE_ENQUIRIES_COLLECTION, id), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiryInFirestore(id: string): Promise<void> {
  const path = `${FIRESTORE_ENQUIRIES_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, FIRESTORE_ENQUIRIES_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
