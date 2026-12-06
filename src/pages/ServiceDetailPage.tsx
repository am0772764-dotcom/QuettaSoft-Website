import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MessageSquare } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  usePublicServices,
  usePublicSiteSettings,
} from '../hooks/usePublicContent';
import { NotFoundPage } from './NotFoundPage';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services } = usePublicServices();
  const siteSettings = usePublicSiteSettings();
  const service = services.find((s) => s.slug === slug && s.published);

  usePageMeta({
    title: service ? service.title : 'Service Not Found',
    description: service
      ? service.shortSummary
      : 'Requested QuettaSoft service could not be found.',
  });

  if (!service) {
    return <NotFoundPage />;
  }

  const otherServices = services.filter(
    (s) => s.published && s.slug !== service.slug
  );

  return (
    <div className="bg-[#F8FAFD] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#4285F4] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#4285F4]" />
          <span>Back to Services</span>
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider tabular-nums text-[#4285F4]">
              0{service.index} · Core Service
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              {service.detailedDescription}
            </p>

            <div className="mt-10 space-y-8">
              <section className="g-card rounded-2xl p-6 sm:p-8">
                <h2 className="text-lg font-semibold text-[#202124]">
                  What Is Typically Included
                </h2>
                <ul className="mt-4 space-y-3">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-[#202124]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#E6F4EA] text-[#188038]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="grid gap-6 sm:grid-cols-2">
                <div className="g-card rounded-2xl p-6">
                  <h2 className="text-base font-semibold text-[#174EA6]">
                    Ideal For
                  </h2>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#5F6368]">
                    {service.idealClients.map((client) => (
                      <li key={client} className="leading-relaxed">
                        · {client}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="g-card rounded-2xl p-6">
                  <h2 className="text-base font-semibold text-[#188038]">
                    Key Benefits
                  </h2>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#5F6368]">
                    {service.benefits.map((benefit) => (
                      <li key={benefit} className="leading-relaxed">
                        · {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="g-card rounded-2xl p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-[#202124]">
                Request This Service
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">
                Share your requirements for{' '}
                <strong className="font-semibold text-[#202124]">
                  {service.title}
                </strong>{' '}
                and we will follow up with next steps.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <Link
                  to={`/contact?service=${service.slug}`}
                  className="g-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                >
                  <span>Request Quote Online</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`${siteSettings.whatsappHref}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum QuettaSoft, I would like to discuss ${service.title}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-4 py-2.5 text-sm font-semibold text-[#188038] hover:bg-[#CEEAD6] transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Discuss on WhatsApp</span>
                </a>
              </div>

              <div className="mt-6 border-t border-[#DADCE0] pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                  Other Services
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {otherServices.map((other) => (
                    <li key={other.id}>
                      <Link
                        to={`/services/${other.slug}`}
                        className="text-[#5F6368] hover:text-[#4285F4] transition-colors"
                      >
                        {other.index}. {other.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
