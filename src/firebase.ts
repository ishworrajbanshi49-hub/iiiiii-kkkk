import { initializeApp } from 'firebase/app';
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  getAuth
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const facebookProvider = new FacebookAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function getFirebaseErrorMessage(err: unknown): string {
  const firebaseErr = err as { code?: string; message?: string };
  const code = firebaseErr?.code || '';
  if (code === 'auth/email-already-in-use') {
    return 'यो Email ID बाट पहिले नै अकाउन्ट बनिसकेको छ। कृपया Login गर्नुहोस्।';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Email ID वा Password मिलेन!';
  }
  if (code === 'auth/weak-password') {
    return 'Password कम्तिमा ६ अक्षरको हुनुपर्छ।';
  }
  if (code === 'auth/invalid-email') {
    return 'कृपया सही Email ID हाल्नुहोस्।';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'लगइन Popup बन्द गरियो।';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase Console -> Authentication -> Sign-in method मा यो लगइन विकल्प Enable गरिएको छैन। Gmail (Google) लगइन सिधै चल्छ।';
  }
  if (code === 'permission-denied') {
    return 'Permission Denied: कृपया प्रमाणित (Verified) इमेलबाट लगइन गर्नुहोस् वा Owner Gmail बाट खोल्नुहोस्।';
  }
  return firebaseErr?.message || 'केही समस्या आयो, कृपया पुनः प्रयास गर्नुहोस्।';
}
