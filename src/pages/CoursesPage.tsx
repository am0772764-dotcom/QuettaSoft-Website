import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePublicCourses } from '../hooks/usePublicContent';
import type { CourseCategory, CourseLevel } from '../types/content';
import { CourseCard } from '../components/CourseCard';
import { ContactCtaBanner } from '../components/ContactCtaBanner';

const CATEGORIES: Array<'All' | CourseCategory> = [
  'All',
  'Web Development',
  'Python Programming',
  'Full Stack Development',
  'Computer Fundamentals',
  'MS Office',
];

const LEVELS: Array<'All' | CourseLevel> = [
  'All',
  'Foundation',
  'Beginner',
  'Intermediate',
];

export function CoursesPage() {
  usePageMeta({
    title: 'Courses Catalogue',
    description:
      'Browse QuettaSoft IT courses: Web Development, Python Programming, Full Stack Development, Computer Fundamentals, and MS Office.',
  });

  const { courses } = usePublicCourses();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CourseCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | CourseLevel>('All');

  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (!course.published) return false;
      if (selectedCategory !== 'All' && course.category !== selectedCategory) return false;
      if (selectedLevel !== 'All' && course.level !== selectedLevel) return false;
      if (!normalized) return true;
      return (
        course.title.toLowerCase().includes(normalized) ||
        course.shortDescription.toLowerCase().includes(normalized) ||
        course.category.toLowerCase().includes(normalized)
      );
    });
  }, [courses, query, selectedCategory, selectedLevel]);

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
  };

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
              Learning Platform · Course Tracks
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              Practical Technology Courses
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              Explore our five core training tracks. Request enrolment directly
              on any course page with a verified Google account—duration and
              fee details appear as published by QuettaSoft administrators.
            </p>
          </div>

          {/* Search and Filter Controls */}
          <div className="g-card mt-8 space-y-4 rounded-2xl p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6368]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search courses by title or topic..."
                  aria-label="Search courses"
                  className="h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] pl-10 pr-10 text-sm text-[#202124] placeholder:text-[#5F6368]/65 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#5F6368] hover:text-[#202124]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#DADCE0] bg-[#F8FAFD] p-1">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSelectedLevel(level)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedLevel === level
                        ? 'bg-[#4285F4] text-white font-semibold'
                        : 'text-[#5F6368] hover:text-[#202124]'
                    }`}
                  >
                    {level === 'All' ? 'All Levels' : level}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === category
                      ? 'border border-[#4285F4]/40 bg-[#E8F0FE] text-[#174EA6] font-semibold'
                      : 'border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#AECBFA] hover:text-[#202124]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {filteredCourses.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="g-card rounded-2xl p-10 text-center">
            <h2 className="text-lg font-semibold text-[#202124]">
              No matching courses found
            </h2>
            <p className="mt-2 text-sm text-[#5F6368]">
              Try clearing your search term or selecting a different category or
              skill level.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="g-btn-primary mt-5 inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      <ContactCtaBanner
        heading="Questions about upcoming batches or course guidance?"
        description="Contact us or message on WhatsApp to ask which track fits your current experience level."
      />
    </div>
  );
}
