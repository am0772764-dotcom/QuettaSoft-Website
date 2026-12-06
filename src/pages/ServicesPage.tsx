import { usePageMeta } from '../hooks/usePageMeta';
import { usePublicServices } from '../hooks/usePublicContent';
import { ServiceCard } from '../components/ServiceCard';
import { ContactCtaBanner } from '../components/ContactCtaBanner';

export function ServicesPage() {
  usePageMeta({
    title: 'Services',
    description:
      'Explore QuettaSoft services: Website Development, AI Integration & AI Automation, School & College Management Systems, and Database Management.',
  });

  const { services } = usePublicServices();
  const publishedServices = services.filter((s) => s.published);

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-[#DADCE0] bg-[#F8FAFD]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 85% 20%, rgba(232,240,254,0.85), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
              Technology Services
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              Software, AI Automation &amp; Data Systems Built for Real Work
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              Every QuettaSoft engagement starts by understanding how your team
              operates today, then scoping a clean, maintainable solution around
              your exact goals.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          {publishedServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <ContactCtaBanner
        heading="Need help scoping the right technical approach?"
        description="Describe your organization’s goals and we will recommend a clear, practical build plan."
      />
    </div>
  );
}
