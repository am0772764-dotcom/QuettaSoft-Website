import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { BRAND_INFO } from '../data/siteContent';
import { usePublicSiteSettings } from '../hooks/usePublicContent';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  usePageMeta({
    title: isPrivacy ? 'Privacy Policy' : 'Terms of Use',
    description: isPrivacy
      ? 'QuettaSoft Privacy Policy covering enquiry information and student portal data handling.'
      : 'QuettaSoft Terms of Use for website visitors and learners.',
  });
  const siteSettings = usePublicSiteSettings();

  return (
    <div className="bg-[#F8FAFD] py-14 sm:py-18">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
          Legal Information
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
        </h1>
        <p className="mt-3 text-xs text-[#5F6368]">
          Effective for {BRAND_INFO.name} · {siteSettings.location}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#5F6368] sm:text-base">
          {isPrivacy ? (
            <>
              <section className="g-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-[#202124]">
                  1. Information You Share
                </h2>
                <p className="mt-2">
                  When you fill out our Contact form or message QuettaSoft via
                  WhatsApp ({siteSettings.phoneDisplay}), we receive only the
                  name, email, phone number, organization, and message details
                  you choose to submit so we can respond to your enquiry.
                </p>
              </section>
              <section className="g-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-[#202124]">
                  2. Student &amp; Platform Accounts
                </h2>
                <p className="mt-2">
                  Authentication and Cloud Firestore records for student
                  profiles, course enrolments, and lesson completion progress
                  are protected by security rules so learners only access their
                  own permitted records and approved courses.
                </p>
              </section>
              <section className="g-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-[#202124]">
                  3. Contact Regarding Privacy
                </h2>
                <p className="mt-2">
                  For questions or corrections regarding submitted information,
                  reach us via our{' '}
                  <Link
                    to="/contact"
                    className="font-medium text-[#4285F4] hover:underline"
                  >
                    Contact page
                  </Link>{' '}
                  or WhatsApp at {siteSettings.phoneDisplay}.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="g-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-[#202124]">
                  1. Website &amp; Services Information
                </h2>
                <p className="mt-2">
                  Service descriptions, architecture concepts, and course
                  listings published on QuettaSoft are provided for
                  informational purposes. Project scope, timelines, and training
                  batch schedules are confirmed directly with clients or learners
                  before work or enrolment begins.
                </p>
              </section>
              <section className="g-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-[#202124]">
                  2. Concept Demos &amp; Sample Content
                </h2>
                <p className="mt-2">
                  Items marked as &ldquo;Concept Demo&rdquo; or &ldquo;Sample
                  Notice&rdquo; represent illustrative engineering blueprints and
                  editable placeholders rather than claims of completed client
                  deployments.
                </p>
              </section>
              <section className="g-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-[#202124]">
                  3. Acceptable Use
                </h2>
                <p className="mt-2">
                  Visitors agree not to misuse contact forms, attempt
                  unauthorized access to protected portals, or redistribute
                  course materials without authorization.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
