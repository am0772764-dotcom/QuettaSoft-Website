import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { usePublicSiteSettings } from '../hooks/usePublicContent';

interface ContactCtaBannerProps {
  heading?: string;
  description?: string;
}

export function ContactCtaBanner({
  heading = 'Ready to plan your next digital system or course track?',
  description = 'Talk directly with QuettaSoft about custom software, AI workflow automation, school management systems, or upcoming IT courses.',
}: ContactCtaBannerProps) {
  const siteSettings = usePublicSiteSettings();
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div
        className="relative overflow-hidden rounded-2xl border border-[#D2E3FC] p-8 sm:p-12"
        style={{
          background: 'linear-gradient(135deg, #E8F0FE 0%, #F8FAFD 60%, #E6F4EA 100%)',
        }}
      >
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#174EA6]">
              {siteSettings.location} · {siteSettings.phoneDisplay}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#202124] sm:text-3xl">
              {heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5F6368]">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/contact"
              className="g-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Request a Quote</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={siteSettings.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="g-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-[#188038] hover:border-[#188038]/40 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-4 w-4 text-[#188038]" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
