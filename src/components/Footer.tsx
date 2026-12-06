import { Link } from 'react-router-dom';
import { MapPin, MessageSquare, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { BRAND_INFO } from '../data/siteContent';
import { usePublicCourses, usePublicServices, usePublicSiteSettings } from '../hooks/usePublicContent';

export function Footer() {
  const { services } = usePublicServices();
  const { courses } = usePublicCourses();
  const siteSettings = usePublicSiteSettings();

  return (
    <footer className="border-t border-[#DADCE0] bg-[#F8FAFD]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="space-y-4 lg:col-span-4">
            <Link to="/" className="inline-block">
              <BrandLogo size="md" showTagline={true} />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#5F6368]">
              {siteSettings.tagline} Modern software engineering, AI automation,
              and practical digital learning from Quetta, Pakistan.
            </p>
            <div className="space-y-2.5 pt-1 text-sm text-[#5F6368]">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#4285F4]" />
                <span>{siteSettings.location} · Digital-first</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#4285F4]" />
                <a
                  href={siteSettings.phoneHref}
                  className="tabular-nums font-medium text-[#202124] hover:text-[#4285F4] transition-colors"
                >
                  {siteSettings.phoneLocal} ({siteSettings.phoneDisplay})
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 shrink-0 text-[#188038]" />
                <a
                  href={siteSettings.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#202124] hover:text-[#188038] transition-colors"
                >
                  WhatsApp Direct ({siteSettings.phoneLocal})
                </a>
              </p>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-[#202124]">Navigation</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5F6368]">
              <li>
                <Link to="/" className="hover:text-[#4285F4] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#4285F4] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-[#4285F4] transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/updates" className="hover:text-[#4285F4] transition-colors">
                  Updates
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#4285F4] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#4285F4] transition-colors">
                  Student Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[#202124]">Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5F6368]">
              {services
                .filter((s) => s.published)
                .map((service) => (
                  <li key={service.id}>
                    <Link
                      to={`/services/${service.slug}`}
                      className="hover:text-[#4285F4] transition-colors"
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          {/* Courses Links */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[#202124]">Courses</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5F6368]">
              {courses
                .filter((c) => c.published)
                .map((course) => (
                  <li key={course.id}>
                    <Link
                      to={`/courses/${course.slug}`}
                      className="hover:text-[#4285F4] transition-colors"
                    >
                      {course.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#DADCE0] pt-8 text-xs text-[#5F6368] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND_INFO.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="hover:text-[#4285F4] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#4285F4] transition-colors">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
