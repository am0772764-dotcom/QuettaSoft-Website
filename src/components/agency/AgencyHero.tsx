import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock, Mail, MapPin, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import heroOfficeImg from '../../assets/images/hero_agency_office_1796940712790.jpg';
import { usePublicSiteSettings } from '../../hooks/usePublicContent';

interface StatDisplayProps {
  rawValue: string;
  label: string;
}

function AnimatedCounter({ rawValue, label }: StatDisplayProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  const simpleMatch = /^(\d+)([+%]?)$/.exec(rawValue.trim());
  const targetNum = simpleMatch ? Number(simpleMatch[1]) : null;
  const suffix = simpleMatch ? simpleMatch[2] : '';

  const [displayNum, setDisplayNum] = useState<number>(targetNum ?? 0);

  useEffect(() => {
    if (targetNum === null) return;
    const node = ref.current;
    if (!node) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayNum(targetNum);
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasAnimated) {
          setHasAnimated(true);
          const duration = 1100;
          const start = performance.now();
          const tick = (now: number) => {
            const elapsed = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            setDisplayNum(Math.round(eased * targetNum));
            if (elapsed < 1) {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [targetNum, hasAnimated]);

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md"
    >
      <p className="font-display text-2xl font-bold tabular-nums text-white sm:text-3xl">
        {targetNum !== null ? `${displayNum}${suffix}` : rawValue}
      </p>
      <p className="mt-1 text-xs font-medium text-slate-200 sm:text-sm">
        {label}
      </p>
    </div>
  );
}

interface AgencyHeroProps {
  onStartProject: () => void;
  onViewWork: () => void;
}

export function AgencyHero({ onStartProject, onViewWork }: AgencyHeroProps) {
  const settings = usePublicSiteSettings();

  const stats = [
    { value: '100%', label: 'Dedication' },
    { value: '100%', label: 'On-Time' },
    { value: '24/7', label: 'Support' },
  ];

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#0A1931] pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Background HD Team Coding Photography */}
      <img
        src={heroOfficeImg}
        alt="Young software developers collaborating on fresh startup web and mobile applications"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Deep Navy (#0A1931) Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(10, 25, 49, 0.95) 0%, rgba(10, 25, 49, 0.86) 54%, rgba(10, 25, 49, 0.65) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#00C2A8]/45 bg-[#00C2A8]/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#00C2A8] sm:text-sm">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>New Startup from Quetta - Now Accepting First Clients</span>
            </span>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Fresh Ideas. Powerful Software. Built in Quetta.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-xl">
              We are QuettaSoft - A new startup building beautiful websites,
              apps &amp; software for local businesses at honest prices.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartProject}
                className="qs-btn-teal inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold sm:text-base cursor-pointer"
              >
                <span>Start Your Project - It&rsquo;s Free to Discuss</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onViewWork}
                className="inline-flex min-h-[52px] items-center justify-center rounded-xl border-2 border-white/75 bg-white/5 px-7 py-3 text-sm font-semibold text-white hover:border-[#00C2A8] hover:bg-white hover:text-[#0A1931] transition-colors sm:text-base cursor-pointer"
              >
                See Demo Work
              </button>
            </div>
          </motion.div>
        </div>

        {/* Trust Bar */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2.5 rounded-2xl border border-white/15 bg-white/8 px-5 py-3.5 text-xs text-slate-200 backdrop-blur-md sm:text-sm"
        >
          <a
            href={`mailto:${settings.email || 'am0772764@gmail.com'}`}
            className="inline-flex items-center gap-2 font-medium hover:text-[#00C2A8] transition-colors"
          >
            <Mail className="h-4 w-4 text-[#00C2A8]" />
            <span>Email: {settings.email || 'am0772764@gmail.com'}</span>
          </a>
          <span className="hidden text-white/25 sm:inline">|</span>
          <span className="inline-flex items-center gap-2 font-medium">
            <MapPin className="h-4 w-4 text-[#00C2A8]" />
            <span>Based in Quetta</span>
          </span>
          <span className="hidden text-white/25 sm:inline">|</span>
          <span className="inline-flex items-center gap-2 font-medium text-[#00C2A8]">
            <Clock className="h-4 w-4" />
            <span>Reply Within 1 Hour</span>
          </span>
        </motion.div>

        {/* Honest Startup Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {stats.map((stat) => (
            <AnimatedCounter
              key={stat.label}
              rawValue={stat.value}
              label={stat.label}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
