import { Link } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, MessageSquare, Sparkles, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { usePageMeta } from '../hooks/usePageMeta';
import { BRAND_INFO } from '../data/siteContent';
import {
  usePublicCourses,
  usePublicPortfolio,
  usePublicServices,
  usePublicSiteSettings,
  usePublicUpdates,
} from '../hooks/usePublicContent';
import { HeroTechIllustration } from '../components/HeroTechIllustration';
import { ServiceCard } from '../components/ServiceCard';
import { AiInnovationSection } from '../components/AiInnovationSection';
import { CourseCard } from '../components/CourseCard';
import { PortfolioCard } from '../components/PortfolioCard';
import { UpdateCard } from '../components/UpdateCard';
import { HomeContactSection } from '../components/HomeContactSection';

const AUDIENCE_SEGMENTS = [
  {
    icon: Building2,
    tint: 'bg-[#E8F0FE] text-[#4285F4]',
    title: 'SMEs, Restaurants & Clinics',
    detail: 'Credible digital storefronts, booking flows, and reliable client enquiry channels.',
  },
  {
    icon: GraduationCap,
    tint: 'bg-[#E6F4EA] text-[#188038]',
    title: 'Schools, Colleges & Universities',
    detail: 'Tailored academic portals, student records, attendance tracking, and institution workflows.',
  },
  {
    icon: Sparkles,
    tint: 'bg-[#FEF7E0] text-[#B06000]',
    title: 'Startups & Corporate Teams',
    detail: 'Custom web software, database architecture, and practical AI workflow automation.',
  },
  {
    icon: Users,
    tint: 'bg-[#FCE8E6] text-[#D93025]',
    title: 'Students & Job Seekers',
    detail: 'Practical training in Web Development, Python, Full Stack, Computer Fundamentals, and MS Office.',
  },
];

export function HomePage() {
  usePageMeta({
    title: 'QuettaSoft — Building a Smarter Digital Future.',
    description:
      'QuettaSoft empowers businesses, educational institutions and individuals through modern software development, AI solutions and digital learning.',
  });

  const { services } = usePublicServices();
  const { courses } = usePublicCourses();
  const { projects } = usePublicPortfolio();
  const { updates } = usePublicUpdates();
  const siteSettings = usePublicSiteSettings();

  const publishedServices = services.filter((s) => s.published);
  const publishedCourses = courses.filter((c) => c.published);
  const publishedProjects = projects.filter((p) => p.published && p.featured);
  const latestUpdates = updates.filter((u) => u.published).slice(0, 3);

  return (
    <div className="bg-white">
      {/* 1. Spacious Google-Inspired Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 75% 15%, rgba(232, 240, 254, 0.75) 0%, rgba(255, 255, 255, 0) 75%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-sm font-semibold text-[#4285F4]">
                {BRAND_INFO.descriptor} · {siteSettings.location}
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Building a Smarter Digital Future.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5F6368] sm:text-lg">
                QuettaSoft empowers businesses, educational institutions and
                individuals through modern software development, AI solutions and
                digital learning.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/services"
                  className="g-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/contact"
                  className="g-btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Contact Us</span>
                </Link>

                <a
                  href={siteSettings.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 px-2 text-sm font-medium text-[#188038] hover:text-[#137333] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span className="tabular-nums">{siteSettings.phoneLocal}</span>
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.06 }}
              className="lg:col-span-6"
            >
              <HeroTechIllustration />
            </motion.div>
          </div>

          {/* Target Audience Strip */}
          <div className="mt-14 grid gap-4 border-t border-[#DADCE0] pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE_SEGMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
                >
                  <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.tint}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#202124]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5F6368]">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Services Section (Light Grey Surface) */}
      <section className="border-t border-[#DADCE0] bg-[#F8FAFD]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#4285F4]">Core Services</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                Software &amp; Systems Built for Real Work
              </h2>
              <p className="mt-3 text-base text-[#5F6368]">
                Clean architecture, dependable performance, and straightforward
                workflows tailored for your organization.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
            >
              <span>All Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-2">
            {publishedServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. AI Innovation Section (White Surface) */}
      <AiInnovationSection />

      {/* 4. Courses & Learning Section (Light Grey Surface) */}
      <section className="bg-[#F8FAFD]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#4285F4]">
                QuettaSoft Academy
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                Learn Practical Digital &amp; Coding Skills
              </h2>
              <p className="mt-3 text-base text-[#5F6368]">
                Five structured courses designed for beginners, students, and
                aspiring developers.
              </p>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Full Catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Portfolio Section (White Surface) */}
      <section className="border-y border-[#DADCE0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#188038]">
                Portfolio &amp; Blueprints
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                Solution Architectures &amp; Concepts
              </h2>
              <p className="mt-3 text-base text-[#5F6368]">
                Reference concepts and administrator-published deployments.
                Concept demos are clearly labelled for transparency.
              </p>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Portfolio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {publishedProjects.length > 0 ? (
            <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publishedProjects.map((project) => (
                <PortfolioCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="g-card mt-9 rounded-2xl p-10 text-center">
              <h3 className="text-lg font-semibold text-[#202124]">
                Portfolio Showcase Ready for Publication
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[#5F6368]">
                Explore QuettaSoft&rsquo;s engineering services while
                administrators publish verified client projects here.
              </p>
              <Link
                to="/services"
                className="g-btn-primary mt-5 inline-flex min-h-[42px] items-center rounded-lg px-5 py-2 text-sm font-semibold"
              >
                Explore Services
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 6. Announcements & Updates Section (Light Grey Surface) */}
      <section className="border-b border-[#DADCE0] bg-[#F8FAFD]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#4285F4]">
                Updates &amp; Announcements
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                Latest News from QuettaSoft
              </h2>
              <p className="mt-3 text-base text-[#5F6368]">
                Official notices and platform announcements published by
                QuettaSoft administrators.
              </p>
            </div>
            <Link
              to="/updates"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
            >
              <span>All Updates</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestUpdates.map((update) => (
              <UpdateCard key={update.id} update={update} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact Section (White Surface) */}
      <HomeContactSection />
    </div>
  );
}
