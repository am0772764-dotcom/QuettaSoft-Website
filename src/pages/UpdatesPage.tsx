import { useMemo, useState } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePublicUpdates } from '../hooks/usePublicContent';
import type { UpdateCategory } from '../types/content';
import { UpdateCard } from '../components/UpdateCard';

const UPDATE_CATEGORIES: Array<'All' | UpdateCategory> = [
  'All',
  'Company News',
  'New Courses',
  'Course Announcements',
  'Service Updates',
  'General Announcements',
];

export function UpdatesPage() {
  usePageMeta({
    title: 'Updates & Announcements',
    description:
      'Read recent announcements, course notices, and service updates from QuettaSoft.',
  });

  const { updates: allUpdates } = usePublicUpdates();
  const [selectedCategory, setSelectedCategory] = useState<'All' | UpdateCategory>('All');

  const updates = useMemo(() => {
    return allUpdates.filter((u) => {
      if (!u.published) return false;
      if (selectedCategory === 'All') return true;
      return u.category === selectedCategory;
    });
  }, [allUpdates, selectedCategory]);

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-[#DADCE0] bg-[#F8FAFD]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 85% 20%, rgba(232,240,254,0.85), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
              News &amp; Announcements
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              Latest Updates
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              Announcements covering new course tracks, batch notices, service
              capabilities, and QuettaSoft platform milestones.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {UPDATE_CATEGORIES.map((category) => (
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
        {updates.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {updates.map((update) => (
              <UpdateCard key={update.id} update={update} />
            ))}
          </div>
        ) : (
          <div className="g-card rounded-2xl p-10 text-center">
            <h2 className="text-lg font-semibold text-[#202124]">
              No updates in this category yet
            </h2>
            <p className="mt-2 text-sm text-[#5F6368]">
              Select &ldquo;All&rdquo; to view all published announcements.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="g-btn-primary mt-5 inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Show All Updates
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
