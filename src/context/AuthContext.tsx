import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import {
  getReadableErrorMessage,
  handleFirestoreError,
  OperationType,
} from '../lib/firestoreErrors';
import type { UserProfile } from '../types/content';

const BOOTSTRAP_ADMIN_EMAIL = 'am0772764@gmail.com';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateOwnProfile: (updates: {
    displayName: string;
    phone: string;
    organization: string;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadOrBootstrapProfile = useCallback(async (user: User) => {
    const uid = user.uid;
    const userPath = `users/${uid}`;
    const email = (user.email || '').trim().slice(0, 200);
    const isBootstrapEmail =
      user.emailVerified && email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

    let adminRecordExists = false;
    if (isBootstrapEmail) {
      adminRecordExists = true;
    } else if (user.emailVerified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        adminRecordExists = adminSnap.exists();
      } catch {
        adminRecordExists = false;
      }
    }

    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setProfile(data);
        setIsAdmin(adminRecordExists || data.role === 'admin');
        return;
      }

      if (!email || !user.emailVerified) {
        setProfile(null);
        setIsAdmin(adminRecordExists);
        return;
      }

      const displayName = (user.displayName || email.split('@')[0] || 'Student')
        .trim()
        .slice(0, 120);

      const newProfile: Record<string, unknown> = {
        uid,
        displayName,
        email,
        role: adminRecordExists ? 'admin' : 'student',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', uid), newProfile);
      setProfile({
        uid,
        displayName,
        email,
        role: adminRecordExists ? 'admin' : 'student',
        status: 'active',
      });
      setIsAdmin(adminRecordExists);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (!user) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        await loadOrBootstrapProfile(user);
      } catch (error) {
        setAuthError(getReadableErrorMessage(error, 'Failed to load account profile.'));
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [loadOrBootstrapProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = getReadableErrorMessage(error, 'Google sign-in failed.');
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await firebaseSignOut(auth);
      setProfile(null);
      setIsAdmin(false);
    } catch (error) {
      const msg = getReadableErrorMessage(error, 'Failed to sign out.');
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const updateOwnProfile = useCallback(
    async (updates: {
      displayName: string;
      phone: string;
      organization: string;
    }) => {
      if (!firebaseUser) {
        throw new Error('You must be signed in to update your profile.');
      }

      const displayName = updates.displayName.trim().slice(0, 120);
      if (displayName.length < 1) {
        throw new Error('Display name cannot be empty.');
      }

      const phone = updates.phone.trim().slice(0, 32);
      const organization = updates.organization.trim().slice(0, 160);
      const path = `users/${firebaseUser.uid}`;

      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          displayName,
          phone,
          organization,
          updatedAt: serverTimestamp(),
        });

        setProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName,
                phone,
                organization,
              }
            : prev
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [firebaseUser]
  );

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    await loadOrBootstrapProfile(firebaseUser);
  }, [firebaseUser, loadOrBootstrapProfile]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        isAdmin,
        authError,
        signInWithGoogle,
        signOut,
        updateOwnProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
