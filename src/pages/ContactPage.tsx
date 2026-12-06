import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { BRAND_INFO } from '../data/siteContent';
import {
  usePublicCourses,
  usePublicServices,
  usePublicSiteSettings,
} from '../hooks/usePublicContent';
import { submitInquiryToFirestore } from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';
import { useAuth } from '../context/AuthContext';

type InquiryType = 'Business Service' | 'Course Enquiry' | 'General';

interface FormState {
  name: string;
  email: string;
  phone: string;
  organization: string;
  inquiryType: InquiryType;
  interest: string;
  message: string;
  consent: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  consent?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage() {
  usePageMeta({
    title: 'Contact & Request a Quote',
    description:
      'Contact QuettaSoft in Quetta, Pakistan via WhatsApp (+92 319 2288680) or our Firestore-backed inquiry form for software services and technology courses.',
  });

  const [searchParams] = useSearchParams();
  const { services } = usePublicServices();
  const { courses } = usePublicCourses();
  const siteSettings = usePublicSiteSettings();
  const { profile, firebaseUser } = useAuth();

  const initialDefaults = useMemo(() => {
    const serviceSlug = searchParams.get('service');
    const courseSlug = searchParams.get('course');
    const inquiryParam = searchParams.get('inquiry');

    const matchedService = services.find((s) => s.slug === serviceSlug);
    const matchedCourse = courses.find((c) => c.slug === courseSlug);

    let inquiryType: InquiryType = 'Business Service';
    let interest = matchedService?.title ?? '';

    if (inquiryParam === 'course' || matchedCourse) {
      inquiryType = 'Course Enquiry';
      interest = matchedCourse?.title ?? '';
    }

    return { inquiryType, interest };
  }, [searchParams, services, courses]);

  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    organization: '',
    inquiryType: initialDefaults.inquiryType,
    interest: initialDefaults.interest,
    message: '',
    consent: false,
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      inquiryType: initialDefaults.inquiryType,
      interest: initialDefaults.interest || prev.interest,
      name: prev.name || profile?.displayName || firebaseUser?.displayName || '',
      email: prev.email || profile?.email || firebaseUser?.email || '',
      phone: prev.phone || profile?.phone || '',
      organization: prev.organization || profile?.organization || '',
    }));
  }, [initialDefaults, profile, firebaseUser]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedInquiry, setSavedInquiry] = useState<{
    id: string;
    payload: FormState;
  } | null>(null);

  const interestOptions =
    form.inquiryType === 'Course Enquiry'
      ? courses.map((c) => c.title)
      : services.map((s) => s.title);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 15) {
      next.message = 'Please share a brief description (at least 15 characters).';
    }
    if (!form.consent) {
      next.consent =
        'Please confirm permission for QuettaSoft to reply to your enquiry.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSavedInquiry(null);
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitInquiryToFirestore(form);
      setSavedInquiry({ id, payload: { ...form } });
      setForm({
        name: profile?.displayName || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        organization: profile?.organization || '',
        inquiryType: 'Business Service',
        interest: '',
        message: '',
        consent: false,
      });
    } catch (error) {
      setSavedInquiry(null);
      setSubmitError(
        getReadableErrorMessage(
          error,
          'We could not save your enquiry right now. Please try again or reach us directly on WhatsApp.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppLink = (payload: FormState) => {
    const lines = [
      `Assalam-o-Alaikum QuettaSoft,`,
      `Name: ${payload.name.trim()}`,
      `Email: ${payload.email.trim()}`,
      payload.phone.trim() ? `Phone: ${payload.phone.trim()}` : null,
      payload.organization.trim()
        ? `Organization: ${payload.organization.trim()}`
        : null,
      `Inquiry Type: ${payload.inquiryType}`,
      payload.interest ? `Topic: ${payload.interest}` : null,
      `Message: ${payload.message.trim()}`,
    ].filter(Boolean);

    return `${siteSettings.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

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
              Contact &amp; Quote Request
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              Start a Project or Course Enquiry
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              Submit your enquiry directly to QuettaSoft or message us on
              WhatsApp. We operate digital-first from Quetta, Pakistan without a
              walk-in office.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <aside className="space-y-6 lg:col-span-4">
            <div className="g-card rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-[#202124]">
                Direct Channels
              </h2>
              <div className="mt-5 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#188038]" />
                  <div>
                    <p className="font-semibold text-[#202124]">WhatsApp</p>
                    <p className="mt-0.5 text-[#5F6368] tabular-nums">
                      {siteSettings.phoneDisplay}
                    </p>
                    <a
                      href={siteSettings.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-4 py-2 text-xs font-semibold text-[#188038] hover:bg-[#CEEAD6] transition-colors"
                    >
                      Open WhatsApp Chat
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#DADCE0] pt-4">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#4285F4]" />
                  <div>
                    <p className="font-semibold text-[#202124]">Phone</p>
                    <a
                      href={siteSettings.phoneHref}
                      className="mt-0.5 block text-[#5F6368] hover:text-[#4285F4] transition-colors tabular-nums"
                    >
                      {siteSettings.phoneLocal} ({siteSettings.phoneDisplay})
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#DADCE0] pt-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4285F4]" />
                  <div>
                    <p className="font-semibold text-[#202124]">Location</p>
                    <p className="mt-0.5 text-[#5F6368]">
                      {siteSettings.location}
                    </p>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      {BRAND_INFO.operatingModel}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="g-card rounded-2xl p-6 sm:p-8"
            >
              <h2 className="text-xl font-semibold text-[#202124]">
                Enquiry Form
              </h2>
              <p className="mt-1.5 text-sm text-[#5F6368]">
                Fields marked with * are required.
              </p>

              {Object.keys(errors).length > 0 && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Please review the highlighted fields below before submitting.
                  </span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {savedInquiry && (
                <div
                  role="status"
                  className="mt-5 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#188038]" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#188038]">
                        Enquiry Saved Successfully
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#202124]">
                        Your enquiry has been recorded in QuettaSoft&rsquo;s
                        database (Reference:{' '}
                        <span className="font-mono font-semibold text-[#174EA6]">
                          {savedInquiry.id}
                        </span>
                        ). If you need an immediate response, you can also open
                        WhatsApp with your message pre-filled.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <a
                          href={buildWhatsAppLink(savedInquiry.payload)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="g-btn-primary inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Follow Up on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setSavedInquiry(null)}
                          className="g-btn-secondary inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-xs font-medium"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#202124]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-invalid={Boolean(errors.name)}
                    className="mt-2 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#D93025]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#202124]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={200}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    className="mt-2 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                    placeholder="you@example.com"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#D93025]">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-medium text-[#202124]"
                  >
                    Phone / WhatsApp (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    maxLength={32}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-2 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                    placeholder="03XX XXXXXXX"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-org"
                    className="block text-sm font-medium text-[#202124]"
                  >
                    Business / School (optional)
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    maxLength={160}
                    value={form.organization}
                    onChange={(e) =>
                      setForm({ ...form, organization: e.target.value })
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                    placeholder="Organization or institute name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-type"
                    className="block text-sm font-medium text-[#202124]"
                  >
                    Enquiry Type
                  </label>
                  <select
                    id="contact-type"
                    value={form.inquiryType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        inquiryType: e.target.value as InquiryType,
                        interest: '',
                      })
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
                  >
                    <option value="Business Service">Business Service</option>
                    <option value="Course Enquiry">Course Enquiry</option>
                    <option value="General">General Question</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-interest"
                    className="block text-sm font-medium text-[#202124]"
                  >
                    {form.inquiryType === 'Course Enquiry'
                      ? 'Course of Interest'
                      : 'Service of Interest'}
                  </label>
                  <select
                    id="contact-interest"
                    value={form.interest}
                    onChange={(e) =>
                      setForm({ ...form, interest: e.target.value })
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select an option (optional)</option>
                    {interestOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#202124]"
                >
                  Project or Course Details *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={2500}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  aria-invalid={Boolean(errors.message)}
                  className="mt-2 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] p-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                  placeholder="Briefly describe what you would like to build or learn..."
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#D93025]">{errors.message}</p>
                )}
              </div>

              <div className="mt-5">
                <label className="flex items-start gap-3 text-sm text-[#5F6368] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) =>
                      setForm({ ...form, consent: e.target.checked })
                    }
                    className="mt-1 h-4 w-4 rounded border-[#DADCE0] accent-[#4285F4]"
                  />
                  <span>
                    I agree that QuettaSoft may store and use these contact
                    details to respond to my enquiry. *
                  </span>
                </label>
                {errors.consent && (
                  <p className="mt-1.5 text-xs text-[#D93025]">{errors.consent}</p>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="g-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                </button>
                <a
                  href={siteSettings.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-[#188038] hover:underline transition-colors"
                >
                  Or message directly on WhatsApp
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
