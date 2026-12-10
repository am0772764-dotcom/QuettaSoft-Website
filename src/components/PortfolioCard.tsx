import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { PortfolioProject } from '../types/content';
import corporateWebImg from '../assets/images/portfolio_corporate_web_1796940713692.jpg';
import mobileFintechImg from '../assets/images/portfolio_mobile_fintech_1796940713070.jpg';
import ecommerceRetailImg from '../assets/images/portfolio_ecommerce_retail_1796940713471.jpg';
import saasErpImg from '../assets/images/portfolio_saas_erp_1796940713990.jpg';

interface PortfolioCardProps {
  project: PortfolioProject;
}

export function resolvePortfolioImage(preset?: string, category?: string): string | null {
  switch (preset) {
    case 'corporate-web':
      return corporateWebImg;
    case 'mobile-fintech':
      return mobileFintechImg;
    case 'ecommerce-retail':
      return ecommerceRetailImg;
    case 'saas-erp':
      return saasErpImg;
    case 'ui-mobile-clinic':
    case 'ui-b2b-store':
      return null;
    default:
      if (category === 'App') return mobileFintechImg;
      if (category === 'E-Commerce') return ecommerceRetailImg;
      return corporateWebImg;
  }
}

export function PortfolioArtwork({
  project,
  heightClass = 'h-52',
}: {
  project: PortfolioProject;
  heightClass?: string;
}) {
  const imageSrc = resolvePortfolioImage(project.imagePreset, project.category);

  if (imageSrc) {
    return (
      <div className={`relative ${heightClass} w-full overflow-hidden rounded-xl bg-[#0A1931]`}>
        <img
          src={imageSrc}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  const isClinic = project.imagePreset === 'ui-mobile-clinic' || project.category === 'App';

  return (
    <div
      className={`relative ${heightClass} w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#0A1931] via-[#11284C] to-[#0E3B4A] p-4 transition-transform duration-500 group-hover:scale-[1.03]`}
    >
      <div className="flex h-full flex-col justify-between rounded-lg border border-white/15 bg-white/95 p-3.5 shadow-lg dark:bg-[#0D1E38]/95">
        <div className="flex items-center justify-between border-b border-[#E5E9F0] pb-2 dark:border-[#1E3354]">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0A1931] dark:bg-white" />
            <span className="h-2 w-2 rounded-full bg-[#00C2A8]" />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#00C2A8]">
            Concept / Demo UI
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-2">
          <div className="rounded-md bg-[#F4F6F8] p-2 dark:bg-[#081529]">
            <p className="text-[9px] text-[#555555] dark:text-slate-400">
              {isClinic ? 'Appointments' : 'Catalogue'}
            </p>
            <p className="mt-0.5 font-display text-xs font-bold text-[#0A1931] dark:text-white">
              {isClinic ? 'Queue Flow' : 'COD Cart'}
            </p>
          </div>
          <div className="rounded-md bg-[#00C2A8]/12 p-2">
            <p className="text-[9px] text-[#0A1931] dark:text-slate-200">
              Preview
            </p>
            <p className="mt-0.5 font-display text-xs font-bold text-[#00C2A8]">
              2 Days
            </p>
          </div>
          <div className="rounded-md bg-[#0A1931] p-2 text-white">
            <p className="text-[9px] text-slate-300">Type</p>
            <p className="mt-0.5 font-display text-xs font-bold text-[#00C2A8]">
              Demo
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-[#555555] dark:text-slate-400">
          <span className="truncate font-medium text-[#0A1931] dark:text-white">
            {project.title}
          </span>
          <span className="font-mono text-[#00C2A8]">Concept</span>
        </div>
      </div>
    </div>
  );
}

export function PortfolioCard({ project }: PortfolioCardProps) {
  return (
    <article className="qs-card qs-card-hover group flex flex-col justify-between rounded-2xl p-5">
      <div>
        <PortfolioArtwork project={project} heightClass="h-48" />

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#00C2A8]">
            {project.category}
          </span>
          <span className="text-[#CBD5E1]" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold text-[#0A1931] dark:text-slate-200">
            Concept / Demo
          </span>
        </div>

        <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#0A1931] dark:text-white">
          <Link
            to={`/portfolio/${project.slug}`}
            className="hover:text-[#00C2A8] transition-colors"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#555555] dark:text-slate-300">
          {project.summary}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#E5E9F0] pt-4 dark:border-[#1E3354]">
        <span className="truncate pr-3 text-xs text-[#555555] dark:text-slate-400">
          {project.technologies.slice(0, 3).join(' · ')}
        </span>
        <Link
          to={`/portfolio/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00C2A8] hover:text-[#0A1931] transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
        >
          <span>View Demo</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
