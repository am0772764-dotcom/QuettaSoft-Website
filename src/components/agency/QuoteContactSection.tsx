import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  usePublicPricingPlans,
  usePublicServices,
  usePublicSiteSettings,
} from '../../hooks/usePublicContent';
import { submitInquiryToFirestore } from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import { useToast } from '../../context/ToastContext';

interface QuoteContactSectionProps {
  preselectedInterest?: string;
  preselectedBudget?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BUDGET_OPTIONS = [
  'Rs 15,000 – Rs 30,000',
  'Rs 30,000 – Rs 60,000',
  'Rs 60,000 – Rs 100,000',
  'Rs 100,000+',
  'Need Guidance / Free Quote',
];

export function QuoteContactSection({
  preselectedInterest = '',
  preselectedBudget = '',
}: QuoteContactSectionProps) {
  const { services } = usePublicServices();
  const { plans } = usePublicPricingPlans();
  const settings = usePublicSiteSettings();
  const { showToast } = useToast();

  const serviceOptions = [
    ...services.filter((s) => s.published).map((s) => s.title),
    ...plans.filter((p) => p.published).map((p) => `${p.name} (${p.priceLabel})`),
    'Other / Custom Consultation',
  ];

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceNeeded, setServiceNeeded] = useState(
    preselectedInterest || services[0]?.title || 'Web Development'
  );
  const [budget, setBudget] = useState(
    preselectedBudget || BUDGET_OPTIONS[0]
  );
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedInterest) {
      setServiceNeeded(preselectedInterest);
    }
  }, [preselectedInterest]);

  useEffect(() => {
    if (preselectedBudget) {
      setBudget(preselectedBudget);
    }
  }, [preselectedBudget]);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const contactEmail = settings.email || 'am0772764@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      showToast(`Copied ${contactEmail} to clipboard!`);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      showToast('Could not copy email automatically.', 'error');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setFormError('Please share a brief message about your project.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitInquiryToFirestore({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        organization: '',
        inquiryType: 'Business Service',
        interest: serviceNeeded,
        budget,
        message: message.trim(),
        consent: true,
      });
      setSubmittedRef(id);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      showToast(`Thank you! We will reply on ${contactEmail} within 1 hour.`);
    } catch (err) {
      const msg = getReadableErrorMessage(
        err,
        'Could not submit your quote request right now. Please try WhatsApp below.'
      );
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-20 lg:py-24 dark:bg-[#06101F]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#00C2A8]">
            Contact Us
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
            Let&rsquo;s Build Something Great Together
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#555555] dark:text-slate-300">
            Have an idea for a website, mobile app, or store? Reach out and we
            reply within 1 hour.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Direct Contact Cards */}
          <aside className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl bg-[#0A1931] p-8 text-white shadow-xl sm:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                  Direct Startup Contact
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Talk Directly With Us
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  No bots or waiting days for replies—email or WhatsApp us
                  directly and get a fast, honest response.
                </p>

                <div className="mt-7 space-y-4">
                  {/* Click-to-Copy Email Card */}
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 p-4 text-left hover:border-[#00C2A8] hover:bg-white/12 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00C2A8]/20 text-[#00C2A8]">
                        <Mail className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                          Click to Copy Email
                        </p>
                        <p className="mt-0.5 truncate font-display text-sm font-semibold text-white">
                          {contactEmail}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-slate-200">
                      {copiedEmail ? (
                        <Check className="h-4 w-4 text-[#00C2A8]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {/* WhatsApp Card */}
                  <a
                    href={settings.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 p-4 text-left hover:border-[#00C2A8] hover:bg-white/12 transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00C2A8]/20 text-[#00C2A8]">
                        <MessageCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                          WhatsApp Chat
                        </p>
                        <p className="mt-0.5 font-display text-sm font-semibold tabular-nums text-white">
                          {settings.phoneDisplay} ({settings.phoneLocal})
                        </p>
                      </div>
                    </div>
                  </a>

                  {/* Location + Response Time */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 shrink-0 text-[#00C2A8]" />
                      <span className="text-slate-200">
                        {settings.location}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 shrink-0 text-[#00C2A8]" />
                      <span className="font-semibold text-[#00C2A8]">
                        We reply within 1 hour
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-white/15 pt-6">
                <a
                  href={settings.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#00C2A8] px-5 py-3 text-sm font-semibold text-white hover:bg-white hover:text-[#0A1931] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Open WhatsApp Chat</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Right: Quote Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="qs-card h-full rounded-3xl p-8 sm:p-10"
            >
              <h3 className="font-display text-2xl font-bold text-[#0A1931] dark:text-white">
                Start a Free Discussion
              </h3>
              <p className="mt-1.5 text-sm text-[#555555] dark:text-slate-300">
                Tell us what you want to build—we&rsquo;ll reply via{' '}
                <span className="font-medium text-[#0A1931] dark:text-[#00C2A8]">
                  {contactEmail}
                </span>{' '}
                within 1 hour.
              </p>

              {formError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {submittedRef && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  role="status"
                  className="mt-5 rounded-2xl border border-[#00C2A8]/40 bg-[#00C2A8]/12 p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00C2A8]" />
                    <div>
                      <p className="font-display text-base font-bold text-[#0A1931] dark:text-white">
                        Thank you! We will reply on {contactEmail} within 1 hour.
                      </p>
                      <p className="mt-1 text-xs text-[#555555] dark:text-slate-300">
                        Reference ID:{' '}
                        <span className="font-mono font-semibold text-[#0A1931] dark:text-white">
                          {submittedRef}
                        </span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="quote-name"
                    className="block text-sm font-medium text-[#0A1931] dark:text-slate-200"
                  >
                    Your Name *
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Bilal Ahmed"
                    className="mt-2 h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 text-sm text-[#0A1931] placeholder:text-[#555555]/60 focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#081529] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#081529]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quote-phone"
                    className="block text-sm font-medium text-[#0A1931] dark:text-slate-200"
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    maxLength={32}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX XXXXXXX"
                    className="mt-2 h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 text-sm text-[#0A1931] placeholder:text-[#555555]/60 focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#081529] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#081529]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quote-email"
                    className="block text-sm font-medium text-[#0A1931] dark:text-slate-200"
                  >
                    Email Address *
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    required
                    maxLength={200}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2 h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 text-sm text-[#0A1931] placeholder:text-[#555555]/60 focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#081529] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#081529]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quote-service"
                    className="block text-sm font-medium text-[#0A1931] dark:text-slate-200"
                  >
                    Service Needed
                  </label>
                  <select
                    id="quote-service"
                    value={serviceNeeded}
                    onChange={(e) => setServiceNeeded(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#081529] dark:text-white"
                  >
                    {!serviceOptions.includes(serviceNeeded) && serviceNeeded && (
                      <option value={serviceNeeded}>{serviceNeeded}</option>
                    )}
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="quote-budget"
                  className="block text-sm font-medium text-[#0A1931] dark:text-slate-200"
                >
                  Estimated Budget
                </label>
                <select
                  id="quote-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="mt-2 h-12 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#081529] dark:text-white"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="quote-message"
                  className="block text-sm font-medium text-[#0A1931] dark:text-slate-200"
                >
                  Message / Project Idea *
                </label>
                <textarea
                  id="quote-message"
                  rows={4}
                  required
                  maxLength={2500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your business, website or app idea, and timeline..."
                  className="mt-2 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-4 text-sm text-[#0A1931] placeholder:text-[#555555]/60 focus:border-[#00C2A8] focus:bg-white focus:outline-none dark:border-[#1E3354] dark:bg-[#081529] dark:text-white dark:placeholder:text-slate-500"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#555555] dark:text-slate-400">
                  Free consultation · We reply within 1 hour.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="qs-btn-teal inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{submitting ? 'Sending...' : 'Send Free Inquiry'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
