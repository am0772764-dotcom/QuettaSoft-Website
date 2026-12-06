import { useMemo, useState } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePublicPortfolio } from '../hooks/usePublicContent';
import type { PortfolioCategory } from '../types/content';
import { PortfolioCard } from '../components/PortfolioCard';
import { ContactCtaBanner } from '../components/ContactCtaBanner';

const PORTFOLIO_CATEGORIES: Array<'All' | PortfolioCategory> = [
  'All',
  'Web Development',
  'AI Automation',
  'Education Systems',
  'Database Engineering',
];

export function PortfolioPage() {
  usePageMeta({
    title: 'Portfolio & Concept Demos',
    description:
      'Explore QuettaSoft architecture concepts and demo blueprints across web platforms, AI automation, school systems, and database engineering.',
  });

  const { projects: allProjects } = usePublicPortfolio();
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');

  const projects = useMemo(() => {
    return allProjects.filter((project) => {
      if (!project.published) return false;
      if (selectedCategory === 'All') return true;
      return project.category === selectedCategory;
    });
  }, [allProjects, selectedCategory]);

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-[#DADCE0] bg-[#F8FAFD]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 85% 20%, rgba(230,244,234,0.85), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#188038]">
              Portfolio &amp; Blueprints
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              System Concepts &amp; Reference Architectures
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              Every entry below clearly labels whether it is an editable{' '}
              <strong className="font-semibold text-[#202124]">
                Concept Demo
              </strong>{' '}
              or a{' '}
              <strong className="font-semibold text-[#202124]">
                Verified Deployment
              </strong>{' '}
              published from the Admin Portal.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {PORTFOLIO_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-[#4285F4] text-white font-semibold'
                    : 'border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#AECBFA] hover:text-[#202124]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {projects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((project) => (
              <PortfolioCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="g-card rounded-2xl p-10 text-center">
            <h2 className="text-lg font-semibold text-[#202124]">
              No entries in this category
            </h2>
            <p className="mt-2 text-sm text-[#5F6368]">
              Select &ldquo;All&rdquo; to review every available architecture
              blueprint.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="g-btn-primary mt-5 inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Show All Projects
            </button>
          </div>
        )}
      </section>

      <ContactCtaBanner
        heading="Planning a system similar to one of these blueprints?"
        description="Reach out with your requirements so we can adapt the architecture to your organization."
      />
    </div>
  );
}
