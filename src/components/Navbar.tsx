import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const NAV_LINKS = [
  { label: 'Home', hash: 'hero' },
  { label: 'Services', hash: 'services' },
  { label: 'Our Work', hash: 'work' },
  { label: 'Why Us', hash: 'why-us' },
  { label: 'Pricing', hash: 'pricing' },
  { label: 'Contact', hash: 'contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { firebaseUser, isAdmin, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const isHomeTop = pathname === '/' && !scrolled && !mobileOpen;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (hash: string) => {
    setMobileOpen(false);
    if (pathname === '/') {
      if (hash === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(hash === 'hero' ? '/' : `/#${hash}`);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    try {
      await signOut();
      showToast('Logged out successfully.');
      navigate('/');
    } catch {
      showToast('Could not log out. Please try again.', 'error');
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        isHomeTop
          ? 'border-b border-white/10 bg-[#0A1931]/45 backdrop-blur-md'
          : 'border-b border-[#E5E9F0] bg-white/95 shadow-[0_6px_24px_rgba(10,25,49,0.08)] backdrop-blur-md dark:border-[#1E3354] dark:bg-[#0A1931]/95'
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => handleNavClick('hero')}
          aria-label="QuettaSoft Home"
          className="shrink-0 whitespace-nowrap rounded-md py-1"
        >
          <BrandLogo size="sm" variant={isHomeTop ? 'dark' : 'auto'} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          {NAV_LINKS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleNavClick(item.hash)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isHomeTop
                  ? 'text-slate-100 hover:bg-white/10 hover:text-[#00C2A8]'
                  : 'text-[#0A1931] hover:bg-[#F4F6F8] hover:text-[#00C2A8] dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-[#00C2A8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isHomeTop
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border-[#E5E9F0] bg-[#F4F6F8] text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:bg-[#112545] dark:text-slate-100'
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#00C2A8]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Auth Controls (Desktop) */}
          {firebaseUser ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/dashboard"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  isHomeTop
                    ? 'border-white/25 bg-white/10 text-white hover:border-[#00C2A8] hover:bg-white/20'
                    : 'border-[#E5E9F0] bg-white text-[#0A1931] hover:border-[#00C2A8] hover:text-[#00C2A8] dark:border-[#1E3354] dark:bg-[#112545] dark:text-white'
                }`}
              >
                <LayoutDashboard className="h-4 w-4 text-[#00C2A8]" />
                <span>Dashboard</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-[#00C2A8]/40 bg-[#00C2A8]/12 px-3 py-2 text-xs font-semibold text-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors whitespace-nowrap"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => void handleLogout()}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isHomeTop
                    ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                    : 'text-[#555555] hover:bg-[#F4F6F8] hover:text-[#0A1931] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5">
              <Link
                to="/login"
                className={`inline-flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  isHomeTop
                    ? 'text-white hover:bg-white/10 hover:text-[#00C2A8]'
                    : 'text-[#0A1931] hover:bg-[#F4F6F8] hover:text-[#00C2A8] dark:text-slate-100 dark:hover:bg-white/10'
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`inline-flex min-h-[40px] items-center rounded-xl border px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  isHomeTop
                    ? 'border-white/30 bg-white/10 text-white hover:border-[#00C2A8] hover:bg-white/20'
                    : 'border-[#D3DBE6] bg-white text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:bg-[#112545] dark:text-white'
                }`}
              >
                Sign Up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="qs-btn-teal hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get a Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border lg:hidden transition-colors cursor-pointer ${
              isHomeTop
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border-[#E5E9F0] bg-white text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:bg-[#112545] dark:text-white'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[#E5E9F0] bg-white shadow-xl lg:hidden dark:border-[#1E3354] dark:bg-[#0A1931]"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleNavClick(item.hash)}
                className="flex min-h-[44px] w-full items-center rounded-xl px-3.5 text-left text-base font-medium text-[#0A1931] hover:bg-[#F4F6F8] hover:text-[#00C2A8] transition-colors dark:text-slate-100 dark:hover:bg-white/10"
              >
                {item.label}
              </button>
            ))}

            <div className="mt-3 flex flex-col gap-2 border-t border-[#E5E9F0] pt-4 dark:border-[#1E3354]">
              {firebaseUser ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 text-sm font-semibold text-[#0A1931] dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#00C2A8]" />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#E5E9F0] text-sm font-semibold text-[#0A1931] dark:border-[#1E3354] dark:text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#00C2A8]/40 bg-[#00C2A8]/10 text-sm font-semibold text-[#00C2A8]"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="qs-btn-teal flex min-h-[46px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Get a Quote
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
