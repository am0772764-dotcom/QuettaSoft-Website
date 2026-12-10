import { auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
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
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getReadableErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred. Please try again.'
): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const raw = error instanceof Error ? error.message : String(error);

  if (code === 'auth/email-already-in-use' || raw.includes('auth/email-already-in-use')) {
    return 'This email is already registered';
  }
  if (code === 'auth/weak-password' || raw.includes('auth/weak-password')) {
    return 'Password must be at least 6 characters';
  }
  if (code === 'auth/user-not-found' || raw.includes('auth/user-not-found')) {
    return 'No account found. Please Sign Up.';
  }
  if (code === 'auth/wrong-password' || raw.includes('auth/wrong-password')) {
    return 'Incorrect password. Try again.';
  }
  if (code === 'auth/invalid-credential' || raw.includes('auth/invalid-credential')) {
    return 'Incorrect password. Try again.';
  }
  if (code === 'auth/invalid-email' || raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests' || raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a few minutes or reset your password.';
  }
  if (
    code === 'auth/operation-not-allowed' ||
    raw.includes('auth/operation-not-allowed')
  ) {
    return 'Email & Password sign-in is not yet enabled in Firebase Console. Please enable it under Authentication -> Sign-in method, or use Sign in with Google below.';
  }
  if (raw.includes('Quota exceeded')) {
    return 'Daily database quota exceeded. Please try again after midnight Pacific or contact am0772764@gmail.com.';
  }
  if (
    raw.includes('Missing or insufficient permissions') ||
    raw.includes('permission-denied')
  ) {
    return 'You do not have permission to perform this action.';
  }
  if (raw.includes('popup-closed-by-user')) {
    return 'Sign-in window was closed before completing authentication.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (raw.includes('the client is offline') || raw.includes('unavailable')) {
    return 'Unable to reach Firebase right now. Please check your connection and try again.';
  }
  return fallback;
}
