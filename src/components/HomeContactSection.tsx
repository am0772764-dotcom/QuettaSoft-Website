import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { usePublicServices, usePublicSiteSettings } from '../hooks/usePublicContent';
import { submitInquiryToFirestore } from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function HomeContactSection() {
  const { services } = usePublicServices();
  const siteSettings = usePublicSiteSettings();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedId(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 15) {
      setErrorMsg('Please write at least 15 characters describing your needs.');
      return;
    }
    if (!consent) {
      setErrorMsg('Please confirm consent so QuettaSoft can reply to you.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitInquiryToFirestore({
        name,
        email,
        phone,
        organization: '',
        inquiryType: 'Business Service',
        interest,
        message,
        consent: true,
      });
      setSavedId(id);
      setName('');
      setEmail('');
      setPhone('');
      setInterest('');
      setMessage('');
      setConsent(false);
    } catch (error) {
      setErrorMsg(
        getReadableErrorMessage(
          error,
          'Could not submit your enquiry right now. Please try WhatsApp directly.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="g-card overflow-hidden rounded-2xl p-6 sm:p-10 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-semibold text-[#4285F4]">Get in Touch</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                Let&rsquo;s Build Something Great Together.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5F6368] sm:text-base">
                Tell us about your website, AI automation workflow, school
                management system, database project, or training goals.
              </p>

              <div className="mt-7 space-y-3.5 text-sm text-[#5F6368]">
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#4285F4]" />
                  <a
                    href={siteSettings.phoneHref}
                    className="tabular-nums font-medium text-[#202124] hover:text-[#4285F4] transition-colors"
                  >
                    {siteSettings.phoneLocal} ({siteSettings.phoneDisplay})
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#4285F4]" />
                  <span>{siteSettings.location} · Digital-first</span>
                </p>
              </div>
            </div>

            <div className="mt-8">
              <a
                href={siteSettings.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-5 py-2.5 text-sm font-semibold text-[#188038] hover:bg-[#CEEAD6] transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
                <span>WhatsApp ({siteSettings.phoneLocal})</span>
              </a>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5 sm:p-7 lg:col-span-7"
          >
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[#D93025]/30 bg-[#FCE8E6] p-3.5 text-xs text-[#D93025]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {savedId && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] p-3.5 text-xs text-[#188038]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Enquiry saved (Ref:{' '}
                  <span className="font-mono font-semibold">{savedId}</span>).
                  Our team will follow up shortly.
                </span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="home-contact-name"
                  className="block text-xs font-medium text-[#202124]"
                >
                  Name *
                </label>
                <input
                  id="home-contact-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-white px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="home-contact-email"
                  className="block text-xs font-medium text-[#202124]"
                >
                  Email *
                </label>
                <input
                  id="home-contact-email"
                  type="email"
                  required
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-white px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="home-contact-phone"
                  className="block text-xs font-medium text-[#202124]"
                >
                  Phone Number
                </label>
                <input
                  id="home-contact-phone"
                  type="tel"
                  maxLength={32}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX XXXXXXX"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-white px-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="home-contact-service"
                  className="block text-xs font-medium text-[#202124]"
                >
                  Service of Interest
                </label>
                <select
                  id="home-contact-service"
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-white px-3.5 text-sm text-[#202124] focus:border-[#4285F4] focus:outline-none"
                >
                  <option value="">Select a service (optional)</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Course Enquiry">Course Enquiry</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="home-contact-message"
                className="block text-xs font-medium text-[#202124]"
              >
                Message *
              </label>
              <textarea
                id="home-contact-message"
                rows={4}
                required
                maxLength={2500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your project or training goals..."
                className="mt-1.5 w-full rounded-lg border border-[#DADCE0] bg-white p-3.5 text-sm text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5F6368] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#DADCE0] accent-[#4285F4]"
              />
              <span>
                I consent to QuettaSoft storing these details to respond to my
                enquiry. *
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="g-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
