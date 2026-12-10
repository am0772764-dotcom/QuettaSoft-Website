import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Check, Layers, Monitor, ShoppingBag, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { usePublicPricingPlans } from '../../hooks/usePublicContent';

type CalcType = 'Website' | 'Store' | 'App';
type CalcDesign = 'Basic' | 'Premium';

interface PricingSectionProps {
  onSelectPlan: (selection: { interest: string; budget?: string }) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const { plans } = usePublicPricingPlans();
  const visiblePlans = plans.filter((p) => p.published);

  const [calcType, setCalcType] = useState<CalcType>('Website');
  const [pages, setPages] = useState<number>(5);
  const [designTier, setDesignTier] = useState<CalcDesign>('Basic');

  const estimatedPrice = useMemo(() => {
    const base = calcType === 'Website' ? 15000 : calcType === 'Store' ? 28000 : 42000;
    const perPage = calcType === 'Website' ? 2000 : calcType === 'Store' ? 3000 : 4500;
    const raw = base + pages * perPage;
    const multiplied = designTier === 'Premium' ? Math.round(raw * 1.3) : raw;
    return Math.round(multiplied / 500) * 500;
  }, [calcType, pages, designTier]);

  const formattedEstimate = `Rs ${estimatedPrice.toLocaleString('en-PK')}`;

  const matchedServiceTitle =
    calcType === 'Store'
      ? 'E-Commerce Store'
      : calcType === 'App'
        ? 'Mobile App Development'
        : 'Web Development';

  const matchedBudgetBucket =
    estimatedPrice < 30000
      ? 'Rs 15,000 – Rs 30,000'
      : estimatedPrice <= 60000
        ? 'Rs 30,000 – Rs 60,000'
        : estimatedPrice <= 100000
          ? 'Rs 60,000 – Rs 100,000'
          : 'Rs 100,000+';

  return (
    <section id="pricing" className="bg-white py-20 lg:py-24 dark:bg-[#06101F]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
            Transparent Pricing + Calculator
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
            Honest Startup Packages &amp; Live Price Estimator
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#555555] dark:text-slate-300">
            Estimate your project cost live in PKR or pick a ready package
            with flexible milestone installments.
          </p>
        </div>

        {/* Live Interactive Price Calculator */}
        <div className="mt-12 rounded-3xl border border-[#E5E9F0] bg-[#F4F6F8] p-6 shadow-sm sm:p-8 lg:p-10 dark:border-[#1E3354] dark:bg-[#0D1E38]">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#00C2A8]/15 text-[#00C2A8]">
                  <Calculator className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0A1931] dark:text-white">
                    Instant Project Cost Calculator
                  </h3>
                  <p className="text-xs text-[#555555] dark:text-slate-400">
                    Select project type, pages, and design style for a transparent estimate
                  </p>
                </div>
              </div>

              {/* Step 1: Type */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200">
                  1. Project Type
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: 'Website', label: 'Website', icon: Monitor },
                      { key: 'Store', label: 'Store', icon: ShoppingBag },
                      { key: 'App', label: 'App', icon: Smartphone },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = calcType === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setCalcType(item.key)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                          active
                            ? 'border-[#00C2A8] bg-[#0A1931] text-white shadow-md dark:bg-[#00C2A8]'
                            : 'border-[#E5E9F0] bg-white text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:bg-[#081529] dark:text-slate-200'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-[#00C2A8]" />
                        <span className={active && 'dark:text-white' ? '' : ''}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Pages (1-10) */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="calc-pages-slider"
                    className="text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    2. Number of Pages / Screens
                  </label>
                  <span className="rounded-lg bg-[#00C2A8]/15 px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-[#00C2A8]">
                    {pages} {pages === 1 ? 'Page' : 'Pages'}
                  </span>
                </div>
                <input
                  id="calc-pages-slider"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={pages}
                  onChange={(e) => setPages(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#D3DBE6] accent-[#00C2A8] dark:bg-[#1E3354]"
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-mono tabular-nums text-[#555555] dark:text-slate-400">
                  <span>1</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>

              {/* Step 3: Design Tier */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200">
                  3. Design Level
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  {(['Basic', 'Premium'] as const).map((tier) => {
                    const active = designTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setDesignTier(tier)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                          active
                            ? 'border-[#00C2A8] bg-[#00C2A8] text-white shadow-sm'
                            : 'border-[#E5E9F0] bg-white text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:bg-[#081529] dark:text-slate-200'
                        }`}
                      >
                        <Layers className="h-4 w-4" />
                        <span>
                          {tier === 'Basic' ? 'Basic Clean UI' : 'Premium Custom UI'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Estimate Result Box */}
            <div className="rounded-2xl bg-[#0A1931] p-7 text-white shadow-xl lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                Estimated Startup Cost
              </p>
              <p className="mt-3 font-display text-4xl font-bold tabular-nums text-white sm:text-5xl">
                {formattedEstimate}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Includes {calcType} · {pages} {pages === 1 ? 'page' : 'pages'} ·{' '}
                {designTier} Design + 2-day preview &amp; 1 month free support.
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#00C2A8]" />
                  <span>Direct communication—no agency middlemen</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#00C2A8]" />
                  <span>Pay comfortably in milestone installments</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#00C2A8]" />
                  <span>Mobile responsive &amp; fast cloud hosting setup</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() =>
                  onSelectPlan({
                    interest: `${matchedServiceTitle} (${pages} pages, ${designTier} UI — Est. ${formattedEstimate})`,
                    budget: matchedBudgetBucket,
                  })
                }
                className="qs-btn-teal mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold cursor-pointer"
              >
                <span>Get Free Quote for This Estimate</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3 Pricing Cards */}
        <div className="mt-14 grid items-stretch gap-7 lg:grid-cols-3">
          {visiblePlans.map((plan, idx) => {
            const highlighted = plan.popular;
            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`relative flex flex-col justify-between rounded-3xl p-8 transition-transform duration-200 ${
                  highlighted
                    ? 'bg-[#0A1931] text-white shadow-2xl ring-2 ring-[#00C2A8] lg:-translate-y-2'
                    : 'qs-card qs-card-hover bg-white text-[#555555] dark:text-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3
                      className={`font-display text-xl font-bold ${
                        highlighted ? 'text-white' : 'text-[#0A1931] dark:text-white'
                      }`}
                    >
                      {plan.name}
                    </h3>
                    {highlighted && (
                      <span className="rounded-lg bg-[#00C2A8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-5">
                    <p
                      className={`font-display text-3xl font-bold tabular-nums sm:text-4xl ${
                        highlighted ? 'text-[#00C2A8]' : 'text-[#0A1931] dark:text-white'
                      }`}
                    >
                      {plan.priceLabel}
                    </p>
                    {plan.billingNote && (
                      <p
                        className={`mt-1.5 text-xs font-medium ${
                          highlighted ? 'text-slate-300' : 'text-[#555555] dark:text-slate-400'
                        }`}
                      >
                        {plan.billingNote}
                      </p>
                    )}
                  </div>

                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      highlighted ? 'text-slate-200' : 'text-[#555555] dark:text-slate-300'
                    }`}
                  >
                    {plan.description}
                  </p>

                  <ul
                    className={`mt-6 space-y-3 border-t pt-6 text-sm ${
                      highlighted
                        ? 'border-white/15 text-slate-200'
                        : 'border-[#E5E9F0] text-[#555555] dark:border-[#1E3354] dark:text-slate-300'
                    }`}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            highlighted
                              ? 'bg-[#00C2A8] text-white'
                              : 'bg-[#00C2A8]/15 text-[#00C2A8]'
                          }`}
                        >
                          <Check className="h-3 w-3 stroke-[2.5]" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectPlan({
                        interest: `${plan.name} (${plan.priceLabel})`,
                        budget:
                          plan.priceLabel === 'Rs 25,000'
                            ? 'Rs 15,000 – Rs 30,000'
                            : plan.priceLabel === 'Rs 55,000'
                              ? 'Rs 30,000 – Rs 60,000'
                              : 'Rs 60,000 – Rs 100,000',
                      })
                    }
                    className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                      highlighted
                        ? 'bg-[#00C2A8] text-white hover:bg-white hover:text-[#0A1931]'
                        : 'qs-btn-teal'
                    }`}
                  >
                    <span>{plan.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
