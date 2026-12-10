import { useState } from 'react';
import { ArrowRight, Check, Info, X } from 'lucide-react';
import { motion } from 'motion/react';
import { usePublicServices } from '../../hooks/usePublicContent';
import { resolveServiceIcon } from '../ServiceCard';
import type { ServiceItem } from '../../types/content';

interface ServicesSectionProps {
  onRequestServiceQuote: (serviceTitle: string) => void;
}

export function ServicesSection({ onRequestServiceQuote }: ServicesSectionProps) {
  const { services } = usePublicServices();
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  const visibleServices = services.filter((s) => s.published).slice(0, 6);

  return (
    <section
      id="services"
      className="bg-white py-20 lg:py-24 dark:bg-[#06101F]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
            Our Services
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
            Honest Software Solutions for Local Businesses
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#555555] dark:text-slate-300">
            Transparent startup pricing starting from Rs 15,000. Pick any
            service below to request a free discussion and design preview.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service, idx) => {
            const Icon = resolveServiceIcon(service.iconName, service.slug);
            const priceLabel = service.startingPrice || 'Starting from Rs 15,000';
            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="qs-card qs-card-hover group flex flex-col justify-between rounded-2xl p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-[#00C2A8]/12 text-[#00C2A8] group-hover:bg-[#00C2A8] group-hover:text-white transition-colors duration-200">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-lg border border-[#00C2A8]/30 bg-[#00C2A8]/8 px-3 py-1 font-display text-xs font-semibold text-[#0A1931] dark:text-[#00C2A8]">
                      {priceLabel}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-semibold text-[#0A1931] dark:text-white">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#555555] dark:text-slate-300">
                    {service.shortSummary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E5E9F0] pt-5 dark:border-[#1E3354]">
                  <button
                    type="button"
                    onClick={() => onRequestServiceQuote(service.title)}
                    className="qs-btn-teal inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm cursor-pointer"
                  >
                    <span>Get This Service</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveService(service)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1931] hover:text-[#00C2A8] transition-colors cursor-pointer dark:text-slate-300 dark:hover:text-[#00C2A8]"
                  >
                    <Info className="h-3.5 w-3.5" />
                    <span>Details</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {activeService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/70 p-4 backdrop-blur-xs"
          onClick={() => setActiveService(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#1E3354] dark:bg-[#0D1E38]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                  {activeService.startingPrice || 'Starting from Rs 15,000'}
                </p>
                <h3
                  id="service-modal-title"
                  className="mt-1.5 font-display text-2xl font-bold text-[#0A1931] dark:text-white"
                >
                  {activeService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                aria-label="Close modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E9F0] text-[#0A1931] hover:border-[#00C2A8] hover:text-[#00C2A8] cursor-pointer dark:border-[#1E3354] dark:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#555555] sm:text-base dark:text-slate-300">
              {activeService.detailedDescription}
            </p>

            {activeService.deliverables.length > 0 && (
              <div className="mt-6 rounded-xl bg-[#F4F6F8] p-5 dark:bg-[#081529]">
                <h4 className="font-display text-sm font-semibold text-[#0A1931] dark:text-white">
                  What Is Included
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {activeService.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#555555] dark:text-slate-300"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00C2A8] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E9F0] pt-5 dark:border-[#1E3354]">
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="qs-btn-outline min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeService.title;
                  setActiveService(null);
                  onRequestServiceQuote(title);
                }}
                className="qs-btn-teal inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2 text-sm font-semibold cursor-pointer"
              >
                <span>Get This Service</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
