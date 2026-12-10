import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { usePublicTestimonials } from '../../hooks/usePublicContent';

export function TestimonialsSection() {
  const { testimonials } = usePublicTestimonials();
  const published = testimonials.filter((t) => t.published);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (published.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % published.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [published.length, paused]);

  if (published.length === 0) return null;

  const safeIndex = activeIndex % published.length;
  const current = published[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + published.length) % published.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % published.length);
  };

  return (
    <section
      className="border-y border-[#E5E9F0] bg-[#F4F6F8] py-20 lg:py-24 dark:border-[#1E3354] dark:bg-[#081529]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
            Mentors &amp; Early Supporters
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
            What People Say About Our Vision
          </h2>
        </div>

        <div className="relative mt-12 rounded-3xl border border-[#E5E9F0] bg-white p-8 shadow-lg sm:p-12 dark:border-[#1E3354] dark:bg-[#0D1E38]">
          <Quote
            aria-hidden="true"
            className="absolute right-8 top-8 h-12 w-12 text-[#00C2A8]/15"
          />

          <div
            className="flex items-center gap-1"
            aria-label={`${current.rating} out of 5 stars`}
          >
            {Array.from({ length: current.rating }).map((_, idx) => (
              <Star
                key={idx}
                className="h-5 w-5 fill-[#00C2A8] text-[#00C2A8]"
              />
            ))}
          </div>

          <blockquote className="mt-6 font-display text-lg leading-relaxed text-[#0A1931] sm:text-2xl sm:leading-relaxed dark:text-white">
            &ldquo;{current.quote}&rdquo;
          </blockquote>

          <div className="mt-8 flex flex-col gap-5 border-t border-[#E5E9F0] pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E3354]">
            <div className="flex items-center gap-4">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-[#0A1931] font-display text-base font-bold text-[#00C2A8] dark:bg-[#142C52]">
                {current.initials}
              </div>
              <div>
                <p className="font-display text-base font-bold text-[#0A1931] dark:text-white">
                  {current.clientName}
                </p>
                <p className="text-sm font-medium text-[#555555] dark:text-slate-400">
                  {current.businessName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="mr-2 flex items-center gap-1.5">
                {published.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View quote ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === safeIndex
                        ? 'w-7 bg-[#00C2A8]'
                        : 'w-2.5 bg-[#CBD5E1] hover:bg-[#0A1931]/40 dark:bg-slate-600'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous quote"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] text-[#0A1931] hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors cursor-pointer dark:border-[#1E3354] dark:bg-[#081529] dark:text-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next quote"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] text-[#0A1931] hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors cursor-pointer dark:border-[#1E3354] dark:bg-[#081529] dark:text-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
