import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { usePublicSiteSettings } from '../hooks/usePublicContent';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Courses', to: '/courses' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Updates', to: '/updates' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { firebaseUser, isAdmin } = useAuth();
  const siteSettings = usePublicSiteSettings();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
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

  const accountLink = firebaseUser
    ? isAdmin
      ? { label: 'Admin Portal', to: '/admin' }
      : { label: 'Dashboard', to: '/student' }
    : { label: 'Student Login', to: '/login' };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#DADCE0] bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled || mobileOpen
          ? 'shadow-[0_2px_10px_rgba(60,64,67,0.08)]'
          : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand lockup */}
        <Link
          to="/"
          aria-label="QuettaSoft Home"
          className="shrink-0 whitespace-nowrap rounded-md py-1"
        >
          <BrandLogo size="sm" showTagline={false} />
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] xl:text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E8F0FE] text-[#174EA6]'
                    : 'text-[#5F6368] hover:bg-[#F8FAFD] hover:text-[#4285F4]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to={accountLink.to}
            className={({ isActive }) =>
              `whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] xl:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#E8F0FE] text-[#174EA6]'
                  : 'text-[#5F6368] hover:bg-[#F8FAFD] hover:text-[#4285F4]'
              }`
            }
          >
            {accountLink.label}
          </NavLink>
        </nav>

        {/* Zone 3: Primary action + mobile drawer trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/contact"
            className="g-btn-primary hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            Get Started
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#DADCE0] bg-white text-[#202124] hover:bg-[#F8FAFD] hover:text-[#4285F4] lg:hidden transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[#DADCE0] bg-white lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E8F0FE] text-[#174EA6]'
                      : 'text-[#202124] hover:bg-[#F8FAFD] hover:text-[#4285F4]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/student"
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E8F0FE] text-[#174EA6]'
                    : 'text-[#5F6368] hover:bg-[#F8FAFD] hover:text-[#4285F4]'
                }`
              }
            >
              {firebaseUser ? 'Student Dashboard' : 'Student Login'}
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E8F0FE] text-[#174EA6]'
                      : 'text-[#174EA6] hover:bg-[#F8FAFD]'
                  }`
                }
              >
                Admin Portal
              </NavLink>
            )}

            <div className="mt-4 flex flex-col gap-2.5 border-t border-[#DADCE0] pt-4">
              <Link
                to="/contact"
                className="g-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold"
              >
                Get Started
              </Link>
              <a
                href={siteSettings.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="g-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium"
              >
                Chat on WhatsApp ({siteSettings.phoneLocal})
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
