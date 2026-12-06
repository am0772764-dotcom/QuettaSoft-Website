import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { PortfolioProject } from '../types/content';

interface PortfolioCardProps {
  project: PortfolioProject;
}

function PortfolioLightVisual({ category }: { category: PortfolioProject['category'] }) {
  const accent =
    category === 'AI Automation'
      ? '#188038'
      : category === 'Education Systems'
        ? '#F9AB00'
        : '#4285F4';

  const tint =
    category === 'AI Automation'
      ? '#E6F4EA'
      : category === 'Education Systems'
        ? '#FEF7E0'
        : '#E8F0FE';

  return (
    <div className="relative h-40 w-full overflow-hidden rounded-xl border border-[#DADCE0] bg-[#F8FAFD]">
      <svg viewBox="0 0 400 180" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="180" fill="#F8FAFD" />
        <g stroke="#DADCE0" strokeOpacity="0.6" strokeWidth="1">
          <line x1="0" y1="45" x2="400" y2="45" />
          <line x1="0" y1="90" x2="400" y2="90" />
          <line x1="0" y1="135" x2="400" y2="135" />
          <line x1="100" y1="0" x2="100" y2="180" />
          <line x1="200" y1="0" x2="200" y2="180" />
          <line x1="300" y1="0" x2="300" y2="180" />
        </g>
        <rect x="28" y="28" width="152" height="20" rx="6" fill={tint} stroke={accent} strokeOpacity="0.45" />
        <rect x="28" y="64" width="236" height="10" rx="4" fill="#DADCE0" />
        <rect x="28" y="84" width="184" height="10" rx="4" fill="#E8EAED" />
        <rect x="28" y="112" width="104" height="36" rx="8" fill="#FFFFFF" stroke="#DADCE0" />
        <rect x="144" y="112" width="104" height="36" rx="8" fill="#FFFFFF" stroke="#DADCE0" />
        <circle cx="332" cy="70" r="24" fill={tint} stroke={accent} strokeOpacity="0.5" strokeWidth="1.5" />
        <circle cx="332" cy="70" r="7" fill={accent} />
      </svg>
    </div>
  );
}

export function PortfolioCard({ project }: PortfolioCardProps) {
  const isVerified = project.badgeType === 'Verified Deployment';

  return (
    <article className="g-card g-card-hover group flex flex-col justify-between rounded-2xl p-6">
      <div>
        <PortfolioLightVisual category={project.category} />

        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`font-semibold ${
              isVerified ? 'text-[#188038]' : 'text-[#174EA6]'
            }`}
          >
            {project.badgeType}
          </span>
          <span className="text-[#DADCE0]" aria-hidden="true">
            ·
          </span>
          <span className="text-[#5F6368]">{project.category}</span>
        </div>

        <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-[#202124]">
          <Link
            to={`/portfolio/${project.slug}`}
            className="hover:text-[#4285F4] transition-colors"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">
          {project.summary}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#DADCE0] pt-4">
        <span className="truncate pr-3 text-xs text-[#5F6368]">
          {project.technologies.slice(0, 3).join(' · ')}
        </span>
        <Link
          to={`/portfolio/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Inspect</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
