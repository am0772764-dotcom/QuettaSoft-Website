import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { usePublicServices, usePublicSiteSettings } from '../hooks/usePublicContent';

export function Footer() {
  const { services } = usePublicServices();
  const siteSettings = usePublicSiteSettings();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (hash: string) => {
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

  return (
    <footer className="bg-[#0A1931] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: About QuettaSoft */}
          <div className="space-y-4 lg:col-span-4">
            <Link
              to="/"
              onClick={() => scrollToSection('hero')}
              className="inline-block"
            >
              <BrandLogo size="md" variant="dark" showTagline={true} />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              We are QuettaSoft — a new startup in Quetta building clean, fast,
              modern websites, mobile apps, and business software at honest
              prices.
            </p>
            <p className="text-xs font-semibold text-[#00C2A8]">
              We reply within 1 hour · Building our first success stories
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('hero')}
                  className="text-slate-300 hover:text-[#00C2A8] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('why-us')}
                  className="text-slate-300 hover:text-[#00C2A8] transition-colors cursor-pointer"
                >
                  Why Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="text-slate-300 hover:text-[#00C2A8] transition-colors cursor-pointer"
                >
                  Concept Demos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('pricing')}
                  className="text-slate-300 hover:text-[#00C2A8] transition-colors cursor-pointer"
                >
                  Pricing
                </button>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-slate-300 hover:text-[#00C2A8] transition-colors"
                >
                  Client Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="font-medium text-[#00C2A8] hover:text-white transition-colors"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {services
                .filter((s) => s.published)
                .slice(0, 6)
                .map((service) => (
                  <li key={service.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection('services')}
                      className="text-left text-slate-300 hover:text-[#00C2A8] transition-colors cursor-pointer"
                    >
                      {service.title}
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2A8]" />
                <a
                  href="mailto:am0772764@gmail.com"
                  className="font-medium text-white hover:text-[#00C2A8] transition-colors break-all"
                >
                  am0772764@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2A8]" />
                <span>{siteSettings.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2A8]" />
                <a
                  href={siteSettings.phoneHref}
                  className="tabular-nums hover:text-[#00C2A8] transition-colors"
                >
                  {siteSettings.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2A8]" />
                <span>We reply within 1 hour</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-white/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
            <span>Copyright 2026 QuettaSoft - Made with Love in Quetta.</span>
            <Link to="/privacy" className="hover:text-[#00C2A8] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#00C2A8] transition-colors">
              Terms of Use
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={siteSettings.facebookUrl || 'https://facebook.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="QuettaSoft on Facebook"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.5v3h2.8v8h3.2z" />
              </svg>
            </a>
            <a
              href={siteSettings.instagramUrl || 'https://instagram.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="QuettaSoft on Instagram"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href={siteSettings.linkedinUrl || 'https://linkedin.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="QuettaSoft on LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.61 4.14 7.5 5.25 7.5C6.36 7.5 7.25 6.61 7.25 5.5C7.25 4.39 6.36 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
              </svg>
            </a>
            <a
              href="mailto:am0772764@gmail.com"
              aria-label="Email QuettaSoft at am0772764@gmail.com"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href={siteSettings.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with QuettaSoft on WhatsApp"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
