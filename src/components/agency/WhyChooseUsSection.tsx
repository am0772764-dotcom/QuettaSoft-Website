import { useState } from 'react';
import { Check, Code2, Handshake, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import teamMeetingImg from '../../assets/images/why_us_team_meeting_1796940712619.jpg';

const STARTUP_ADVANTAGES = [
  {
    title: 'Full Attention',
    detail:
      'You are not just one of 100 clients. Every business we partner with gets our full focus, energy, and fast iteration.',
  },
  {
    title: 'Affordable Startup Pricing',
    detail:
      'Transparent PKR pricing with zero big-agency overhead, clear packages starting from Rs 15,000, and flexible installments.',
  },
  {
    title: 'Direct Talk With Developer',
    detail:
      'No middleman or slow account managers—talk directly with the developer crafting your project via WhatsApp or email.',
  },
  {
    title: 'Modern Design & Latest Tech',
    detail:
      'Clean UI built with React, TypeScript, Firebase, and Google Sheets sync so your site feels fast on every screen.',
  },
];

const DELIVERY_PROMISE = [
  {
    title: '2-Day Design Preview',
    detail:
      'See real visual screens of your website or app within 48 hours before full coding starts.',
  },
  {
    title: 'Reply Within 1 Hour',
    detail:
      'Send any question to am0772764@gmail.com or WhatsApp and hear back from us within 1 hour.',
  },
  {
    title: 'Milestone Installments',
    detail:
      'Split project cost cleanly across discovery, design approval, and final live launch.',
  },
  {
    title: 'Free 1 Month Launch Support',
    detail:
      'We stay right beside you after launch for tweaks, guidance, and updates at zero extra cost.',
  },
];

const TECH_STACK_ITEMS = [
  {
    title: 'Modern Frontend Interfaces',
    detail:
      'React, TypeScript, Tailwind CSS, and smooth animations tested on mobile and desktop.',
  },
  {
    title: 'Firebase Auth & Cloud Database',
    detail:
      'Real-time Cloud Firestore records, secure user login, and strict data protection rules.',
  },
  {
    title: 'Google Sheets Sync',
    detail:
      'Export and track your business leads and project requests directly inside Google Sheets.',
  },
  {
    title: 'E-Commerce & WhatsApp Flows',
    detail:
      'Cash on Delivery checkouts, instant WhatsApp notifications, and SEO-friendly structure.',
  },
];

type TabKey = 'startup' | 'promise' | 'stack';

export function WhyChooseUsSection() {
  const [activeTab, setActiveTab] = useState<TabKey>('startup');

  const activeItems =
    activeTab === 'startup'
      ? STARTUP_ADVANTAGES
      : activeTab === 'promise'
        ? DELIVERY_PROMISE
        : TECH_STACK_ITEMS;

  return (
    <section
      id="why-us"
      className="border-y border-[#E5E9F0] bg-[#F4F6F8] py-20 lg:py-24 dark:border-[#1E3354] dark:bg-[#081529]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: HD Team Photography */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl bg-[#0A1931] shadow-xl">
              <img
                src={teamMeetingImg}
                alt="QuettaSoft developers collaborating on clean startup web and app prototypes"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-xl bg-[#0A1931]/92 p-4 text-white backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                      Fresh Ideas · Quetta, Pakistan
                    </p>
                    <p className="mt-1 font-display text-base font-semibold text-white">
                      Building Our First Success Stories Together
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#00C2A8] px-3 py-1.5 font-display text-xs font-bold text-white">
                    New Startup
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Interactive Tabs + 4 Checkmarked Reasons */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6"
          >
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
              Why Choose A Startup?
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
              Personal Attention &amp; Honest Craft Over Agency Overhead
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#555555] dark:text-slate-300">
              Because we are hungry to prove our quality with every single launch,
              your website or app gets direct developer care from day one.
            </p>

            {/* Interactive Tabs */}
            <div
              role="tablist"
              aria-label="Why choose QuettaSoft startup"
              className="mt-7 inline-flex flex-wrap gap-2 rounded-xl border border-[#E5E9F0] bg-white p-1.5 dark:border-[#1E3354] dark:bg-[#0D1E38]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'startup'}
                onClick={() => setActiveTab('startup')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  activeTab === 'startup'
                    ? 'bg-[#0A1931] text-white dark:bg-[#00C2A8]'
                    : 'text-[#555555] hover:text-[#0A1931] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#00C2A8]" />
                <span>Why A Startup?</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'promise'}
                onClick={() => setActiveTab('promise')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  activeTab === 'promise'
                    ? 'bg-[#0A1931] text-white dark:bg-[#00C2A8]'
                    : 'text-[#555555] hover:text-[#0A1931] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Handshake className="h-3.5 w-3.5 text-[#00C2A8]" />
                <span>Our Promise</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'stack'}
                onClick={() => setActiveTab('stack')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  activeTab === 'stack'
                    ? 'bg-[#0A1931] text-white dark:bg-[#00C2A8]'
                    : 'text-[#555555] hover:text-[#0A1931] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Code2 className="h-3.5 w-3.5 text-[#00C2A8]" />
                <span>Latest Tech</span>
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {activeItems.map((point) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-[#E5E9F0] bg-white p-5 shadow-xs dark:border-[#1E3354] dark:bg-[#0D1E38]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00C2A8] text-white">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                    <h3 className="font-display text-sm font-semibold text-[#0A1931] dark:text-white">
                      {point.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#555555] dark:text-slate-300">
                    {point.detail}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
