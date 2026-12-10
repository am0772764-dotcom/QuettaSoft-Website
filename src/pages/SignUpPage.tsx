import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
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

interface PasswordStrength {
  label: 'Weak' | 'Medium' | 'Strong';
  score: 1 | 2 | 3;
  barClass: string;
  textClass: string;
}

function getPasswordStrength(pw: string): PasswordStrength | null {
  if (!pw) return null;
  let points = 0;
  if (pw.length >= 6) points += 1;
  if (pw.length >= 10) points += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) points += 1;
  if (/[0-9]/.test(pw)) points += 1;
  if (/[^A-Za-z0-9]/.test(pw)) points += 1;

  if (pw.length < 6 || points <= 2) {
    return {
      label: 'Weak',
      score: 1,
      barClass: 'bg-red-500 w-1/3',
      textClass: 'text-red-600 dark:text-red-400',
    };
  }
  if (points <= 3) {
    return {
      label: 'Medium',
      score: 2,
      barClass: 'bg-amber-500 w-2/3',
      textClass: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    label: 'Strong',
    score: 3,
    barClass: 'bg-[#00C2A8] w-full',
    textClass: 'text-[#00C2A8]',
  };
}

export function SignUpPage() {
  usePageMeta({
    title: 'Join QuettaSoft | Sign Up',
    description:
      'Create a QuettaSoft account to launch your software project, discuss requirements directly with our Quetta startup team, and track updates.',
    noIndex: true,
  });

  const navigate = useNavigate();
  const { showToast } = useToast();
  const { authReady, firebaseUser, authError, signUpWithEmail, signInWithGoogle } =
    useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [busyEmail, setBusyEmail] = useState(false);
  const [busyGoogle, setBusyGoogle] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  useEffect(() => {
    if (authReady && firebaseUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [authReady, firebaseUser, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (fullName.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match. Please re-enter carefully.');
      return;
    }
    if (!acceptedTerms) {
      setLocalError('Please accept the Terms & Privacy Policy to create an account.');
      return;
    }

    setBusyEmail(true);
    try {
      await signUpWithEmail({
        fullName,
        email,
        phone,
        password,
      });
      showToast('Account created! Welcome to QuettaSoft.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLocalError(getReadableErrorMessage(err, 'Unable to create account.'));
    } finally {
      setBusyEmail(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setLocalError(null);
    setBusyGoogle(true);
    try {
      await signInWithGoogle();
      showToast('Welcome to QuettaSoft!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLocalError(
        getReadableErrorMessage(err, 'Google sign-up failed. Please try again.')
      );
    } finally {
      setBusyGoogle(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#F4F6F8] py-10 sm:py-16 dark:bg-[#06101F]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#E5E9F0] bg-white shadow-[0_24px_60px_rgba(10,25,49,0.1)] lg:grid lg:grid-cols-12 dark:border-[#1E3354] dark:bg-[#0D1E38]">
          {/* Left Navy Startup Benefits Panel */}
          <div className="relative flex flex-col justify-between bg-[#0A1931] p-8 text-white sm:p-10 lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                background:
                  'radial-gradient(circle at 80% 15%, rgba(0,194,168,0.45), transparent 60%)',
              }}
            />

            <div className="relative">
              <BrandLogo size="md" variant="dark" showTagline={true} />

              <span className="mt-8 inline-flex items-center gap-2 rounded-lg border border-[#00C2A8]/35 bg-[#00C2A8]/15 px-3 py-1 text-xs font-semibold text-[#00C2A8]">
                <Sparkles className="h-3.5 w-3.5" />
                Join QuettaSoft
              </span>

              <h1 className="mt-4 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                Build Your Next Website or App With Our Quetta Startup
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Create your free client account to submit project ideas, review honest
                pricing, and keep everything organized in one place.
              </p>

              <ul className="mt-8 space-y-4 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00C2A8]" />
                  <span>Design preview in 2 days before final build starts.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00C2A8]" />
                  <span>Sync your project requests straight to Google Sheets.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00C2A8]" />
                  <span>We reply within 1 hour via email or WhatsApp.</span>
                </li>
              </ul>
            </div>

            <div className="relative mt-10 border-t border-white/15 pt-5 text-xs text-slate-300">
              <p>Quetta, Balochistan, Pakistan</p>
              <p className="mt-1 text-[#00C2A8]">am0772764@gmail.com</p>
            </div>
          </div>

          {/* Right Sign Up Form */}
          <div className="p-8 sm:p-10 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
              Create Account
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0A1931] dark:text-white">
              Join QuettaSoft Today
            </h2>

            {displayError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{displayError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    Full Name
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                    <input
                      id="signup-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="h-11 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    Phone / WhatsApp
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                    <input
                      id="signup-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 3XX XXXXXXX"
                      className="h-11 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="h-11 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-11 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#555555] hover:text-[#0A1931] dark:text-slate-300 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    Confirm Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555555] dark:text-slate-400" />
                    <input
                      id="signup-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="h-11 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] pl-10 pr-11 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#555555] hover:text-[#0A1931] dark:text-slate-300 cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Strength Meter */}
              {strength && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#555555] dark:text-slate-400">
                      Password Strength
                    </span>
                    <span className={`font-semibold ${strength.textClass}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E9F0] dark:bg-[#1E3354]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strength.barClass}`}
                    />
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#555555] dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#D3DBE6] text-[#00C2A8] focus:ring-[#00C2A8]"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="font-semibold text-[#00C2A8] hover:underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-semibold text-[#00C2A8] hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={busyEmail || busyGoogle}
                className="qs-btn-teal flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {busyEmail && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Create Account</span>
              </button>
            </form>

            <div className="relative my-5 flex items-center">
              <div className="flex-grow border-t border-[#E5E9F0] dark:border-[#1E3354]" />
              <span className="mx-3 shrink-0 text-xs font-semibold uppercase tracking-wider text-[#555555] dark:text-slate-400">
                OR
              </span>
              <div className="flex-grow border-t border-[#E5E9F0] dark:border-[#1E3354]" />
            </div>

            <button
              type="button"
              disabled={busyGoogle || busyEmail}
              onClick={() => void handleGoogleSignUp()}
              className="gsi-material-button disabled:opacity-60"
            >
              <span className="gsi-material-button-content-wrapper">
                {busyGoogle ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#00C2A8]" />
                ) : (
                  <GoogleGIcon />
                )}
                <span>
                  {busyGoogle ? 'Connecting Google...' : 'Sign up with Google'}
                </span>
              </span>
            </button>

            <p className="mt-6 border-t border-[#E5E9F0] pt-5 text-center text-sm text-[#555555] dark:border-[#1E3354] dark:text-slate-300">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#00C2A8] hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
