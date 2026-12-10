import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Database,
  Globe,
  GraduationCap,
  Palette,
  ShoppingBag,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import type { ServiceItem } from '../types/content';

interface ServiceCardProps {
  service: ServiceItem;
}

export function resolveServiceIcon(iconName?: string, slug?: string) {
  switch (iconName || slug) {
    case 'globe':
    case 'web-development':
    case 'website-development':
      return Globe;
    case 'smartphone':
    case 'mobile-app-development':
      return Smartphone;
    case 'palette':
    case 'ui-ux-design':
      return Palette;
    case 'shopping-bag':
    case 'e-commerce-store':
      return ShoppingBag;
    case 'cpu':
    case 'custom-software':
    case 'ai-integration-automation':
      return Cpu;
    case 'trending-up':
    case 'digital-marketing-seo':
      return TrendingUp;
    case 'school-college-management-system':
      return GraduationCap;
    case 'database-management':
      return Database;
    default:
      return Globe;
  }
}

export function ServiceCard({ service }: ServiceCardProps) {
  const Icon = resolveServiceIcon(service.iconName, service.slug);

  return (
    <article className="qs-card qs-card-hover group flex flex-col justify-between rounded-2xl p-6 sm:p-7">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00C2A8]/12 text-[#00C2A8] group-hover:bg-[#00C2A8] group-hover:text-white transition-colors">
            <Icon className="h-6 w-6" />
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#0A1931]/55">
            {service.index.padStart(2, '0')}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-[#0A1931]">
          <Link
            to={`/services/${service.slug}`}
            className="hover:text-[#00C2A8] transition-colors"
          >
            {service.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#555555]">
          {service.shortSummary}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E9F0] pt-4">
        <Link
          to={`/services/${service.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00C2A8] hover:text-[#0A1931] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Learn More</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <Link
          to={`/contact?service=${service.slug}`}
          className="text-xs font-medium text-[#555555] hover:text-[#0A1931] transition-colors whitespace-nowrap shrink-0"
        >
          Request Quote
        </Link>
      </div>
    </article>
  );
}
