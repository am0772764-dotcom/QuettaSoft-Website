import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  getAccessToken,
  googleProvider,
  setCachedAccessToken,
} from '../lib/firebase';
import {
  getReadableErrorMessage,
  handleFirestoreError,
  OperationType,
} from '../lib/firestoreErrors';
import type { UserProfile } from '../types/content';

const BOOTSTRAP_ADMIN_EMAIL = 'am0772764@gmail.com';

interface SignUpInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authError: string | null;
  googleSheetsToken: string | null;
  signUpWithEmail: (input: SignUpInput) => Promise<void>;
  signInWithEmail: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<{ user: User; accessToken: string | null }>;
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
  const [googleSheetsToken, setGoogleSheetsToken] = useState<string | null>(
    () => getAccessToken()
  );

  const loadOrBootstrapProfile = useCallback(
    async (user: User, extraPhone = '', explicitName = '') => {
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

        if (!email) {
          setProfile(null);
          setIsAdmin(adminRecordExists);
          return;
        }

        const displayName = (
          explicitName ||
          user.displayName ||
          email.split('@')[0] ||
          'Client'
        )
          .trim()
          .slice(0, 120);

        const cleanPhone = extraPhone.trim().slice(0, 32);

        const newProfile: Record<string, unknown> = {
          uid,
          displayName,
          email,
          ...(cleanPhone ? { phone: cleanPhone } : {}),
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
          ...(cleanPhone ? { phone: cleanPhone } : {}),
          role: adminRecordExists ? 'admin' : 'student',
          status: 'active',
        });
        setIsAdmin(adminRecordExists);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (!user) {
        setCachedAccessToken(null);
        setGoogleSheetsToken(null);
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      setGoogleSheetsToken(getAccessToken());
      try {
        await loadOrBootstrapProfile(user);
      } catch (error) {
        setAuthError(
          getReadableErrorMessage(error, 'Failed to load account profile.')
        );
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [loadOrBootstrapProfile]);

  const signUpWithEmail = useCallback(
    async ({ fullName, email, phone, password }: SignUpInput) => {
      setAuthError(null);
      try {
        await setPersistence(auth, browserLocalPersistence);
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        const cleanName = fullName.trim().slice(0, 120);
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
        await loadOrBootstrapProfile(cred.user, phone, cleanName);
      } catch (error) {
        const msg = getReadableErrorMessage(error, 'Could not create account.');
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    [loadOrBootstrapProfile]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      setAuthError(null);
      try {
        await setPersistence(
          auth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } catch (error) {
        const msg = getReadableErrorMessage(error, 'Sign-in failed.');
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      const msg = getReadableErrorMessage(
        error,
        'Could not send password reset email.'
      );
      throw new Error(msg);
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await setPersistence(auth, browserLocalPersistence);
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken ?? null;
      if (token) {
        setCachedAccessToken(token);
        setGoogleSheetsToken(token);
      }
      return { user: result.user, accessToken: token };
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
      setCachedAccessToken(null);
      setGoogleSheetsToken(null);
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
        googleSheetsToken,
        signUpWithEmail,
        signInWithEmail,
        sendPasswordReset,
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
