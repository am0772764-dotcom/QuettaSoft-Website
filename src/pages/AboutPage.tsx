import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { AUDIENCE_GROUPS, BRAND_INFO } from '../data/siteContent';
import { usePublicSiteSettings } from '../hooks/usePublicContent';
import { ContactCtaBanner } from '../components/ContactCtaBanner';

const VALUES = [
  {
    index: '01',
    tint: 'bg-[#E8F0FE] text-[#4285F4]',
    title: 'Practical Innovation',
    description:
      'We focus on software and AI tools that solve tangible workflow problems for local businesses and institutions.',
  },
  {
    index: '02',
    tint: 'bg-[#E6F4EA] text-[#188038]',
    title: 'Quality & Reliability',
    description:
      'Clean architecture, validated inputs, and dependable data structures so systems remain easy to maintain over time.',
  },
  {
    index: '03',
    tint: 'bg-[#FEF7E0] text-[#B06000]',
    title: 'Accessibility',
    description:
      'Interfaces and learning tracks designed to stay approachable on mobile devices and welcoming for beginners.',
  },
  {
    index: '04',
    tint: 'bg-[#FCE8E6] text-[#D93025]',
    title: 'Transparency',
    description:
      'Clear project scoping, honest communication, and zero fabricated metrics, reviews, or inflated promises.',
  },
  {
    index: '05',
    tint: 'bg-[#E8F0FE] text-[#174EA6]',
    title: 'Continuous Learning',
    description:
      'Empowering students and job seekers in Quetta with practical technical education that matches modern industry practices.',
  },
];

export function AboutPage() {
  usePageMeta({
    title: 'About QuettaSoft',
    description:
      'Learn about QuettaSoft, an AI-enabled software services and IT education company operating digital-first from Quetta, Pakistan.',
  });
  const siteSettings = usePublicSiteSettings();

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-[#DADCE0] bg-[#F8FAFD]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 85% 15%, rgba(232,240,254,0.85), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>About {BRAND_INFO.name} · {siteSettings.location}</span>
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              {siteSettings.tagline}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              QuettaSoft is an AI-enabled technology company based in Quetta,
              Balochistan, Pakistan. Operating as a digital-first engineering
              and training practice, we build practical web software and deliver
              accessible technology education for businesses, institutions, and
              students.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="g-card rounded-2xl p-7 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
              Our Mission
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-[#202124]">
              Practical Software &amp; Accessible Skills
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6368] sm:text-base">
              Help local businesses, schools, and organizations modernize their
              operations with reliable websites, databases, and AI-enabled
              workflows—while equipping students with clear, hands-on technology
              training.
            </p>
          </div>

          <div
            className="rounded-2xl border border-[#D2E3FC] p-7 sm:p-8"
            style={{
              background:
                'linear-gradient(135deg, #E8F0FE 0%, #F8FAFD 60%, #E6F4EA 100%)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[#188038]">
              Our Vision
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-[#202124]">
              A Stronger Digital Ecosystem from Quetta
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6368] sm:text-base">
              Bridge the gap between modern software engineering and everyday
              organizations across Balochistan and Pakistan through honest
              delivery, long-term maintainability, and local talent growth.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-t border-[#DADCE0] bg-[#F8FAFD]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
              Principles
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#202124] sm:text-3xl">
              How We Work
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((val) => (
              <div
                key={val.index}
                className="g-card g-card-hover rounded-2xl p-6"
              >
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-semibold tabular-nums ${val.tint}`}>
                  {val.index}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#202124]">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="border-t border-[#DADCE0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#188038]">
                Who We Serve
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#202124] sm:text-3xl">
                Built for Businesses, Institutions &amp; Learners
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {AUDIENCE_GROUPS.map((group) => (
              <div
                key={group.title}
                className="g-card g-card-hover rounded-2xl p-6"
              >
                <h3 className="text-lg font-semibold text-[#202124]">
                  {group.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">
                  {group.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-[#CEEAD6] bg-[#E6F4EA]/60 p-6 text-sm text-[#202124]">
            <p className="font-semibold text-[#188038]">
              Operating Model &amp; Verified Records Policy
            </p>
            <p className="mt-1.5 leading-relaxed text-[#5F6368]">
              QuettaSoft operates digital-first from Quetta with direct online
              and WhatsApp collaboration rather than a walk-in office. Team
              biographies, client reviews, and completed deployment metrics are
              never fabricated and appear only when verified entries are
              published through the Admin Portal.
            </p>
          </div>
        </div>
      </section>

      <ContactCtaBanner
        heading="Start a conversation with QuettaSoft"
        description="Whether you are planning a custom business system or looking to join a training track, reach out directly."
      />
    </div>
  );
}
