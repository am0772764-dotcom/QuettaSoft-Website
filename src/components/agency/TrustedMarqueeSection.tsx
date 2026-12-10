import { Code2, Clock, HeartHandshake, Sparkles } from 'lucide-react';

const STARTUP_PROMISES = [
  { label: 'Fresh Ideas in Quetta', detail: 'Modern Web & App Craft' },
  { label: 'Direct Developer Access', detail: 'Zero Middleman Delays' },
  { label: '2-Day Design Preview', detail: 'Review Before Coding' },
  { label: 'Honest PKR Pricing', detail: 'Built for Local Startups' },
  { label: '1-Hour Reply Guarantee', detail: 'am0772764@gmail.com' },
  { label: 'Free 1-Month Support', detail: 'Care After Launch' },
  { label: 'Google Sheets & Firebase', detail: 'Smart Cloud Sync' },
];

export function TrustedMarqueeSection() {
  return (
    <section
      aria-label="Startup values"
      className="overflow-hidden border-b border-[#E5E9F0] bg-[#F4F6F8] py-7 dark:border-[#1E3354] dark:bg-[#081529]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#0A1931]/75 sm:text-sm dark:text-slate-300">
          Building Our First Success Stories in Quetta &amp; Across Pakistan
        </p>
      </div>

      <div className="relative mt-5 overflow-hidden">
        <div className="animate-qs-marquee gap-5 px-4">
          {[...STARTUP_PROMISES, ...STARTUP_PROMISES].map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="flex shrink-0 items-center gap-3 rounded-xl border border-[#E5E9F0] bg-white px-5 py-3 shadow-xs dark:border-[#1E3354] dark:bg-[#0D1E38]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#00C2A8]/12 text-[#00C2A8]">
                {idx % 4 === 0 ? (
                  <Sparkles className="h-4 w-4" />
                ) : idx % 4 === 1 ? (
                  <Code2 className="h-4 w-4" />
                ) : idx % 4 === 2 ? (
                  <Clock className="h-4 w-4" />
                ) : (
                  <HeartHandshake className="h-4 w-4" />
                )}
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-[#0A1931] whitespace-nowrap dark:text-white">
                  {item.label}
                </p>
                <p className="text-[11px] font-medium text-[#555555] whitespace-nowrap dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
