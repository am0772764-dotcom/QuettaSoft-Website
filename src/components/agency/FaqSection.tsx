import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePublicFaqs } from '../../hooks/usePublicContent';

export function FaqSection() {
  const { faqs } = usePublicFaqs();
  const visibleFaqs = faqs.filter((f) => f.published);
  const [openId, setOpenId] = useState<string>(visibleFaqs[0]?.id || 'faq-1');

  return (
    <section className="border-t border-[#E5E9F0] bg-[#F4F6F8] py-20 lg:py-24 dark:border-[#1E3354] dark:bg-[#081529]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
            FAQ
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#555555] dark:text-slate-300">
            Clear answers about startup pricing, installments, timelines, and
            how to reach our Quetta team directly.
          </p>
        </div>

        <div className="mt-10 space-y-3.5">
          {visibleFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-2xl border bg-white transition-colors dark:bg-[#0D1E38] ${
                  isOpen
                    ? 'border-[#00C2A8] shadow-md'
                    : 'border-[#E5E9F0] dark:border-[#1E3354]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? '' : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                >
                  <span className="font-display text-base font-semibold text-[#0A1931] sm:text-lg dark:text-white">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
                      isOpen
                        ? 'rotate-180 bg-[#00C2A8] text-white'
                        : 'bg-[#F4F6F8] text-[#0A1931] dark:bg-[#081529] dark:text-white'
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-[#E5E9F0] px-6 py-5 text-sm leading-relaxed text-[#555555] sm:text-base dark:border-[#1E3354] dark:text-slate-300">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
