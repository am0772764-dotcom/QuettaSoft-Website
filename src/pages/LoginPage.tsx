import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

interface LoginPageProps {
  mode: 'login' | 'register';
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginPage({ mode }: LoginPageProps) {
  const isRegister = mode === 'register';
  usePageMeta({
    title: isRegister ? 'Student Registration' : 'Sign In',
    description:
      'Sign in or register for a QuettaSoft account using verified Google Authentication.',
    noIndex: true,
  });

  const navigate = useNavigate();
  const {
    authReady,
    firebaseUser,
    profile,
    isAdmin,
    authError,
    signInWithGoogle,
    signOut,
  } = useAuth();
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      navigate('/student');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="relative overflow-hidden bg-[#F8FAFD] py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(232,240,254,0.85), transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-md px-4 sm:px-6">
        <div className="g-card rounded-2xl p-8 sm:p-10">
          <div className="mb-6">
            <BrandLogo size="sm" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
            QuettaSoft Accounts
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202124] sm:text-3xl">
            {isRegister
              ? 'Create Your Student Account'
              : 'Sign In to QuettaSoft'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
            {isRegister
              ? 'New accounts are automatically created with a standard student role and verified Google identity.'
              : 'Access your student learning portal, course enrolments, or authorized administration workspace.'}
          </p>

          {displayError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{displayError}</span>
            </div>
          )}

          {!authReady ? (
            <div className="mt-8 flex items-center gap-3 text-sm text-[#5F6368]">
              <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
              <span>Checking authentication session...</span>
            </div>
          ) : firebaseUser ? (
            <div className="mt-7 space-y-5">
              <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-[#4285F4]">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#202124]">
                      {profile?.displayName ||
                        firebaseUser.displayName ||
                        'Signed In'}
                    </p>
                    <p className="truncate text-xs text-[#5F6368]">
                      {firebaseUser.email}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#5F6368]">
                  Role:{' '}
                  <span className="font-semibold text-[#174EA6]">
                    {isAdmin ? 'Administrator' : 'Student'}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/student"
                  className="g-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  <span>Student Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D2E3FC] bg-[#E8F0FE] px-4 py-2.5 text-sm font-semibold text-[#174EA6] hover:bg-[#D2E3FC]/60 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Admin Portal</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="g-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-[#5F6368]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-7 space-y-5">
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg border border-[#DADCE0] bg-white px-5 py-3 text-sm font-semibold text-[#202124] shadow-sm hover:bg-[#F8FAFD] hover:border-[#AECBFA] transition-colors disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
                    <span>Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <p className="text-xs leading-relaxed text-[#5F6368]">
                Google Sign-In ensures accounts use verified identities without
                storing raw passwords. Students cannot self-assign administrator
                permissions.
              </p>

              <div className="border-t border-[#DADCE0] pt-4 text-xs text-[#5F6368]">
                {isRegister ? (
                  <span>
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-semibold text-[#4285F4] hover:underline"
                    >
                      Sign in here
                    </Link>
                  </span>
                ) : (
                  <span>
                    New to QuettaSoft courses?{' '}
                    <Link
                      to="/register"
                      className="font-semibold text-[#4285F4] hover:underline"
                    >
                      Register as a student
                    </Link>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
