import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePublicPortfolio } from '../hooks/usePublicContent';
import { NotFoundPage } from './NotFoundPage';

export function PortfolioDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { projects } = usePublicPortfolio();
  const project = projects.find((p) => p.slug === slug && p.published);

  usePageMeta({
    title: project ? project.title : 'Project Not Found',
    description: project
      ? project.summary
      : 'Requested QuettaSoft portfolio concept could not be found.',
  });

  if (!project) {
    return <NotFoundPage />;
  }

  return (
    <div className="bg-[#F8FAFD] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#4285F4] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#4285F4]" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="mt-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6368]">
            <span
              className={`font-semibold ${
                project.badgeType === 'Verified Deployment'
                  ? 'text-[#188038]'
                  : 'text-[#174EA6]'
              }`}
            >
              {project.badgeType}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#5F6368] sm:text-lg">
            {project.summary}
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#D2E3FC] bg-[#E8F0FE] p-4 text-xs leading-relaxed text-[#174EA6]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4285F4]" />
            <span>{project.outcomeNote}</span>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <section className="g-card rounded-2xl p-6">
              <h2 className="text-base font-semibold text-[#174EA6]">
                Operational Challenge
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368]">
                {project.problem}
              </p>
            </section>

            <section className="g-card rounded-2xl p-6">
              <h2 className="text-base font-semibold text-[#188038]">
                Proposed Architecture
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368]">
                {project.solution}
              </p>
            </section>
          </div>

          <section className="g-card mt-6 rounded-2xl p-6">
            <h2 className="text-base font-semibold text-[#202124]">
              Technology Components
            </h2>
            <p className="mt-2.5 text-sm font-medium text-[#4285F4]">
              {project.technologies.join(' · ')}
            </p>
          </section>

          <div className="g-card mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <div>
              <h2 className="text-base font-semibold text-[#202124]">
                Want to scope a tailored version for your team?
              </h2>
              <p className="mt-1 text-sm text-[#5F6368]">
                Request a consultation based on your workflow and requirements.
              </p>
            </div>
            <Link
              to="/contact"
              className="g-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Request Quote</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
