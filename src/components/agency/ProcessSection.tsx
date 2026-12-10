import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Code,
  MessageSquareText,
  Paintbrush,
  Rocket,
} from 'lucide-react';

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Free Discussion',
    subtitle: 'WhatsApp / Email',
    description:
      'Chat with us directly on WhatsApp or email am0772764@gmail.com. We reply within 1 hour with honest scope and pricing.',
    details: [
      '100% free consultation—no obligation or pushy sales pitch.',
      'We clarify your goals, target audience, pages, and budget in plain language.',
      'Receive an honest PKR quote and clear timeline the same day.',
    ],
    icon: MessageSquareText,
  },
  {
    number: '02',
    title: 'Design Preview in 2 Days',
    subtitle: 'Visual First',
    description:
      'Within 48 hours we prepare a clean visual preview so you see how your brand looks before full coding starts.',
    details: [
      'Review typography, colors, layout structure, and mobile preview.',
      'Request layout adjustments right away—zero confusion later.',
      'Approve the look before moving into development.',
    ],
    icon: Paintbrush,
  },
  {
    number: '03',
    title: 'Development',
    subtitle: 'Clean Engineering',
    description:
      'We engineer your website, app, Firebase database, and Google Sheets integration with fast performance on every device.',
    details: [
      'Written in clean React, TypeScript, Tailwind CSS, and Cloud Firestore.',
      'Share progress links during build so you can test features live.',
      'Thoroughly checked on Android, iPhone, tablet, and desktop screens.',
    ],
    icon: Code,
  },
  {
    number: '04',
    title: 'Launch + Free 1 Month Support',
    subtitle: 'Post-Launch Care',
    description:
      'We deploy your software live and stay available for a full complimentary month of updates, fixes, and guidance.',
    details: [
      'Smooth live domain & hosting setup with SSL security.',
      'Walkthrough session showing how to use your Dashboard & Sheets sync.',
      'Free 1 month dedicated support via WhatsApp & am0772764@gmail.com.',
    ],
    icon: Rocket,
  },
];

export function ProcessSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentStep = PROCESS_STEPS[selectedIdx];

  return (
    <section className="bg-[#0A1931] py-20 text-white lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
            Interactive Process
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How We Go From Idea to Launch
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Click any step below to see exactly what happens at each stage of
            your project.
          </p>
        </div>

        <div className="relative mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Desktop connecting line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-12 hidden h-0.5 bg-gradient-to-r from-[#00C2A8]/25 via-[#00C2A8] to-[#00C2A8]/25 lg:block"
          />

          {PROCESS_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = idx === selectedIdx;
            return (
              <motion.button
                type="button"
                key={step.number}
                onClick={() => setSelectedIdx(idx)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`relative flex flex-col rounded-2xl border p-6 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#00C2A8] bg-[#142C52] shadow-xl shadow-[#00C2A8]/15 ring-1 ring-[#00C2A8]'
                    : 'border-white/12 bg-[#112545]/80 hover:border-[#00C2A8]/60 hover:bg-[#13294D]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? 'bg-[#00C2A8] text-white shadow-lg shadow-[#00C2A8]/30'
                        : 'bg-white/10 text-[#00C2A8]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-3xl font-bold tabular-nums text-[#00C2A8]/45">
                    {step.number}
                  </span>
                </div>

                <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-[#00C2A8]">
                  {step.subtitle}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-white">
                  {step.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {step.description}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Interactive Step Details Box */}
        <div className="mt-8 rounded-2xl border border-[#00C2A8]/30 bg-[#112545] p-6 sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                Step {currentStep.number} · {currentStep.subtitle}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                {currentStep.title}
              </h3>
            </div>

            <ul className="grid gap-2.5 sm:grid-cols-3 md:max-w-3xl">
              {currentStep.details.map((detail) => (
                <li
                  key={detail}
                  className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs leading-relaxed text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2A8]" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
