import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Database, Globe, GraduationCap } from 'lucide-react';
import type { ServiceItem, ServiceSlug } from '../types/content';

interface ServiceCardProps {
  service: ServiceItem;
}

const SERVICE_VISUAL_CONFIG: Record<
  ServiceSlug,
  { icon: typeof Globe; bgClass: string; iconClass: string; labelClass: string }
> = {
  'website-development': {
    icon: Globe,
    bgClass: 'bg-[#E8F0FE]',
    iconClass: 'text-[#4285F4]',
    labelClass: 'text-[#174EA6]',
  },
  'ai-integration-automation': {
    icon: Cpu,
    bgClass: 'bg-[#E6F4EA]',
    iconClass: 'text-[#188038]',
    labelClass: 'text-[#188038]',
  },
  'school-college-management-system': {
    icon: GraduationCap,
    bgClass: 'bg-[#FEF7E0]',
    iconClass: 'text-[#B06000]',
    labelClass: 'text-[#B06000]',
  },
  'database-management': {
    icon: Database,
    bgClass: 'bg-[#FCE8E6]',
    iconClass: 'text-[#D93025]',
    labelClass: 'text-[#D93025]',
  },
};

export function ServiceCard({ service }: ServiceCardProps) {
  const visual = SERVICE_VISUAL_CONFIG[service.slug] ?? {
    icon: Globe,
    bgClass: 'bg-[#E8F0FE]',
    iconClass: 'text-[#4285F4]',
    labelClass: 'text-[#174EA6]',
  };
  const Icon = visual.icon;

  return (
    <article className="g-card g-card-hover group flex flex-col justify-between rounded-2xl p-6 sm:p-7">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${visual.bgClass} ${visual.iconClass}`}>
            <Icon className="h-6 w-6" />
          </div>
          <span className={`font-mono text-xs font-medium tabular-nums ${visual.labelClass}`}>
            0{service.index}
          </span>
        </div>

        <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#202124]">
          <Link
            to={`/services/${service.slug}`}
            className="hover:text-[#4285F4] transition-colors"
          >
            {service.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368]">
          {service.shortSummary}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DADCE0] pt-4">
        <Link
          to={`/services/${service.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Learn More</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <Link
          to={`/contact?service=${service.slug}`}
          className="text-xs font-medium text-[#5F6368] hover:text-[#202124] transition-colors whitespace-nowrap shrink-0"
        >
          Request Quote
        </Link>
      </div>
    </article>
  );
}
