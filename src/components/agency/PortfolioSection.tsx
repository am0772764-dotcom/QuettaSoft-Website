import { useMemo, useState } from 'react';
import { ArrowRight, Eye, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePublicPortfolio } from '../../hooks/usePublicContent';
import { PortfolioArtwork } from '../PortfolioCard';
import type { PortfolioProject } from '../../types/content';

type FilterOption = 'All' | 'Website' | 'App' | 'E-Commerce';

const FILTER_TABS: FilterOption[] = ['All', 'Website', 'App', 'E-Commerce'];

interface PortfolioSectionProps {
  onStartSimilarProject: (projectTitle: string) => void;
}

export function PortfolioSection({
  onStartSimilarProject,
}: PortfolioSectionProps) {
  const { projects } = usePublicPortfolio();
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null
  );

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return publishedProjects.slice(0, 6);
    return publishedProjects.filter((p) => {
      if (selectedCategory === 'Website') {
        return (
          p.category === 'Website' ||
          p.category === 'Web Development' ||
          p.category === 'Education Systems' ||
          p.category === 'Database Engineering'
        );
      }
      if (selectedCategory === 'App') {
        return p.category === 'App' || p.category === 'AI Automation';
      }
      return p.category === 'E-Commerce';
    });
  }, [publishedProjects, selectedCategory]);

  return (
    <section
      id="work"
      className="bg-white py-20 lg:py-24 dark:bg-[#06101F]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
              Our Work · Concept &amp; Demos
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
              What We Can Build For You
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#555555] dark:text-slate-300">
              Honest interactive prototypes and demo concepts showing what our
              Quetta startup can design and ship for your business.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter concept demo projects"
            className="inline-flex flex-wrap gap-2 rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-1.5 dark:border-[#1E3354] dark:bg-[#0D1E38]"
          >
            {FILTER_TABS.map((tab) => {
              const active = selectedCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    active
                      ? 'bg-[#00C2A8] text-white shadow-xs'
                      : 'text-[#0A1931] hover:bg-white dark:text-slate-200 dark:hover:bg-[#112545]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                onClick={() => setActiveProject(project)}
                className="qs-card qs-card-hover group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-5"
              >
                <div>
                  <div className="relative overflow-hidden rounded-xl">
                    <PortfolioArtwork project={project} heightClass="h-52" />
                    <span className="absolute left-3 top-3 rounded-lg bg-[#0A1931]/90 px-2.5 py-1 text-[11px] font-semibold text-[#00C2A8] backdrop-blur-xs">
                      Concept / Demo
                    </span>
                    <div className="absolute inset-0 flex items-center justify-center bg-[#0A1931]/75 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-2 rounded-xl bg-[#00C2A8] px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Demo</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#00C2A8]">
                      {project.category}
                    </span>
                    <span className="font-medium text-[#555555] dark:text-slate-400">
                      Concept / Demo
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold text-[#0A1931] group-hover:text-[#00C2A8] transition-colors dark:text-white">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#555555] dark:text-slate-300">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E5E9F0] pt-4 text-xs dark:border-[#1E3354]">
                  <span className="truncate pr-2 font-medium text-[#555555] dark:text-slate-400">
                    {project.technologies.slice(0, 3).join(' · ')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0A1931] group-hover:text-[#00C2A8] whitespace-nowrap shrink-0 dark:text-white">
                    View Demo <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Concept / Demo Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/70 p-4 backdrop-blur-xs"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#1E3354] dark:bg-[#0D1E38]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                  {activeProject.category} · Concept / Demo
                </p>
                <h3
                  id="case-study-title"
                  className="mt-1.5 font-display text-2xl font-bold text-[#0A1931] dark:text-white"
                >
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close demo preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E9F0] text-[#0A1931] hover:border-[#00C2A8] hover:text-[#00C2A8] cursor-pointer dark:border-[#1E3354] dark:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <PortfolioArtwork project={activeProject} heightClass="h-60" />
            </div>

            <div className="mt-6 rounded-xl border border-[#00C2A8]/25 bg-[#00C2A8]/8 p-4 text-sm font-medium text-[#0A1931] dark:text-slate-100">
              {activeProject.outcomeNote}
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F4F6F8] p-5 dark:bg-[#081529]">
                <h4 className="font-display text-sm font-semibold text-[#0A1931] dark:text-white">
                  Problem Solved
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#555555] dark:text-slate-300">
                  {activeProject.problem}
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F6F8] p-5 dark:bg-[#081529]">
                <h4 className="font-display text-sm font-semibold text-[#0A1931] dark:text-white">
                  Concept Solution
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#555555] dark:text-slate-300">
                  {activeProject.solution}
                </p>
              </div>
            </div>

            <div className="mt-5 text-xs text-[#555555] dark:text-slate-400">
              <span className="font-semibold text-[#0A1931] dark:text-white">
                Built With:{' '}
              </span>
              {activeProject.technologies.join(' · ')}
            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#E5E9F0] pt-5 dark:border-[#1E3354]">
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="qs-btn-outline min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeProject.title;
                  setActiveProject(null);
                  onStartSimilarProject(`Build: ${title}`);
                }}
                className="qs-btn-teal inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2 text-sm font-semibold cursor-pointer"
              >
                <span>Build This For My Business</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
