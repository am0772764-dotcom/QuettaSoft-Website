import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo } from '../components/BrandLogo';
import { getReadableErrorMessage } from '../lib/firestoreErrors';

function GoogleGIcon() {
  return (
    <svg viewBox="0 0 24 24" className="gsi-material-button-icon" aria-hidden="true">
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

export function LoginPage() {
  usePageMeta({
    title: 'Login | QuettaSoft',
    description:
      'Sign in to your QuettaSoft client dashboard to request projects, track progress, and sync with Google Sheets.',
    noIndex: true,
  });

  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    authReady,
    firebaseUser,
    authError,
    signInWithEmail,
    signInWithGoogle,
    sendPasswordReset,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [busyEmail, setBusyEmail] = useState(false);
  const [busyGoogle, setBusyGoogle] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && firebaseUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [authReady, firebaseUser, navigate]);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password) {
      setLocalError('Please enter both your email address and password.');
      return;
    }

    setBusyEmail(true);
    try {
      await signInWithEmail(email, password, rememberMe);
      showToast('Welcome back to QuettaSoft!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLocalError(getReadableErrorMessage(err, 'Incorrect password. Try again.'));
    } finally {
      setBusyEmail(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setBusyGoogle(true);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google successfully!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLocalError(
        getReadableErrorMessage(err, 'Unable to sign in with Google right now.')
      );
    } finally {
      setBusyGoogle(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setResetSuccess(null);

    const targetEmail = (resetEmail || email).trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setLocalError('Please enter a valid email address to reset your password.');
      return;
    }

    setResetBusy(true);
    try {
      await sendPasswordReset(targetEmail);
      const msg = `Password reset link sent to ${targetEmail}. Please check your inbox.`;
      setResetSuccess(msg);
      showToast('Password reset email sent!');
    } catch (err) {
      setLocalError(
        getReadableErrorMessage(err, 'Could not send password reset email.')
      );
    } finally {
      setResetBusy(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#F4F6F8] py-10 sm:py-16 dark:bg-[#06101F]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#E5E9F0] bg-white shadow-[0_24px_60px_rgba(10,25,49,0.1)] lg:grid lg:grid-cols-12 dark:border-[#1E3354] dark:bg-[#0D1E38]">
          {/* Left Navy Startup Panel */}
          <div className="relative flex flex-col justify-between bg-[#0A1931] p-8 text-white sm:p-10 lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                background:
                  'radial-gradient(circle at 20% 20%, rgba(0,194,168,0.45), transparent 60%)',
              }}
            />

            <div className="relative">
              <BrandLogo size="md" variant="dark" showTagline={true} />

              <span className="mt-8 inline-flex items-center gap-2 rounded-lg border border-[#00C2A8]/35 bg-[#00C2A8]/15 px-3 py-1 text-xs font-semibold text-[#00C2A8]">
                <Sparkles className="h-3.5 w-3.5" />
                Client &amp; Startup Portal
              </span>

              <h1 className="mt-4 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                Sign In to Your QuettaSoft Workspace
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Manage your project requests, talk directly with our developers in
                Quetta, and export your project tracker to Google Sheets.
              </p>

              <ul className="mt-8 space-y-4 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#00C2A8]" />
                  <span>Direct communication with our founders — zero middlemen.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#00C2A8]" />
                  <span>Fast response: We reply within 1 hour on am0772764@gmail.com.</span>
                </li>
              </ul>
            </div>

            <div className="relative mt-10 border-t border-white/15 pt-5 text-xs text-slate-300">
              <p>Based in Quetta, Balochistan, Pakistan</p>
              <p className="mt-1 text-[#00C2A8]">am0772764@gmail.com · +92 319 2288680</p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-8 sm:p-10 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                  {resetMode ? 'Account Recovery' : 'Welcome Back'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#0A1931] dark:text-white">
                  {resetMode ? 'Reset Your Password' : 'Login to Your Account'}
                </h2>
              </div>
              {resetMode && (
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setLocalError(null);
                    setResetSuccess(null);
                  }}
                  className="text-xs font-semibold text-[#00C2A8] hover:underline cursor-pointer"
                >
                  Back to Login
                </button>
              )}
            </div>

            {displayError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{displayError}</span>
              </div>
            )}

            {resetSuccess && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#00C2A8]/40 bg-[#00C2A8]/10 p-3.5 text-sm text-[#0A1931] dark:text-slate-100"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2A8]" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {!authReady ? (
              <div className="mt-10 flex items-center gap-3 text-sm text-[#555555] dark:text-slate-300">
                <Loader2 className="h-5 w-5 animate-spin text-[#00C2A8]" />
                <span>Checking your session...</span>
              </div>
            ) : resetMode ? (
              <form onSubmit={handleForgotPassword} className="mt-6 space-y-5">
                <p className="text-sm text-[#555555] dark:text-slate-300">
                  Enter the email address linked to your QuettaSoft account and we will
                  send a password reset link.
                </p>

                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={resetEmail || email}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-4 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={resetBusy}
                  className="qs-btn-teal flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {resetBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Send Reset Link</span>
                </button>
              </form>
            ) : (
              <div className="mt-6 space-y-6">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                    >
                      Email Address
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-4 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                    >
                      Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-12 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#555555] hover:text-[#0A1931] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#555555] dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-[#D3DBE6] text-[#00C2A8] focus:ring-[#00C2A8]"
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setLocalError(null);
                        setResetSuccess(null);
                        setResetMode(true);
                      }}
                      className="text-xs font-semibold text-[#00C2A8] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={busyEmail || busyGoogle}
                    className="qs-btn-teal flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {busyEmail && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Login</span>
                  </button>
                </form>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-[#E5E9F0] dark:border-[#1E3354]" />
                  <span className="mx-3 shrink-0 text-xs font-semibold uppercase tracking-wider text-[#555555] dark:text-slate-400">
                    OR
                  </span>
                  <div className="flex-grow border-t border-[#E5E9F0] dark:border-[#1E3354]" />
                </div>

                <button
                  type="button"
                  disabled={busyGoogle || busyEmail}
                  onClick={() => void handleGoogleSignIn()}
                  className="gsi-material-button disabled:opacity-60"
                >
                  <span className="gsi-material-button-content-wrapper">
                    {busyGoogle ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#00C2A8]" />
                    ) : (
                      <GoogleGIcon />
                    )}
                    <span>
                      {busyGoogle ? 'Signing in with Google...' : 'Sign in with Google'}
                    </span>
                  </span>
                </button>

                <p className="border-t border-[#E5E9F0] pt-5 text-center text-sm text-[#555555] dark:border-[#1E3354] dark:text-slate-300">
                  New to QuettaSoft?{' '}
                  <Link
                    to="/signup"
                    className="font-semibold text-[#00C2A8] hover:underline"
                  >
                    Create an Account (Sign Up)
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
