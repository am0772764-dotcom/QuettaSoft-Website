import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BadgeDollarSign,
  CheckCircle2,
  HelpCircle,
  Loader2,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  deleteFaqAdmin,
  deletePricingPlanAdmin,
  deleteTestimonialAdmin,
  fetchAllFaqsAdmin,
  fetchAllPricingPlansAdmin,
  fetchAllTestimonialsAdmin,
  saveFaqAdmin,
  savePricingPlanAdmin,
  saveTestimonialAdmin,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import type { FaqItem, PricingPlan, TestimonialItem } from '../../types/content';

export function AdminPricingFaqTab() {
  const [subTab, setSubTab] = useState<'pricing' | 'testimonials' | 'faqs'>(
    'pricing'
  );
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [editingTestimonial, setEditingTestimonial] =
    useState<TestimonialItem | null>(null);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [planRows, testRows, faqRows] = await Promise.all([
        fetchAllPricingPlansAdmin(),
        fetchAllTestimonialsAdmin(),
        fetchAllFaqsAdmin(),
      ]);
      setPlans(planRows);
      setTestimonials(testRows);
      setFaqs(faqRows);
    } catch (err) {
      setError(
        getReadableErrorMessage(
          err,
          'Unable to load pricing plans, testimonials, and FAQs.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    if (
      editingPlan.name.trim().length < 2 ||
      editingPlan.priceLabel.trim().length < 2 ||
      editingPlan.description.trim().length < 5
    ) {
      setError('Plan name, price label, and description are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await savePricingPlanAdmin(editingPlan);
      setPlans((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const next = exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
        return next.sort((a, b) => a.orderIndex - b.orderIndex);
      });
      setEditingPlan(null);
      setNotice(`Saved pricing plan "${saved.name}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save pricing plan.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (id: string) => {
    setError(null);
    try {
      await deletePricingPlanAdmin(id);
      setPlans((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteKey(null);
      setNotice('Pricing plan deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete pricing plan.'));
    }
  };

  const handleSaveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial) return;
    if (
      editingTestimonial.clientName.trim().length < 2 ||
      editingTestimonial.businessName.trim().length < 2 ||
      editingTestimonial.quote.trim().length < 10
    ) {
      setError(
        'Client name, business name, and review quote (min 10 chars) are required.'
      );
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await saveTestimonialAdmin(editingTestimonial);
      setTestimonials((prev) => {
        const exists = prev.some((t) => t.id === saved.id);
        const next = exists
          ? prev.map((t) => (t.id === saved.id ? saved : t))
          : [...prev, saved];
        return next.sort((a, b) => a.orderIndex - b.orderIndex);
      });
      setEditingTestimonial(null);
      setNotice(`Saved review by ${saved.clientName}.`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save testimonial.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    setError(null);
    try {
      await deleteTestimonialAdmin(id);
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      setConfirmDeleteKey(null);
      setNotice('Testimonial deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete testimonial.'));
    }
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    if (
      editingFaq.question.trim().length < 5 ||
      editingFaq.answer.trim().length < 10
    ) {
      setError('Question (5+ chars) and answer (10+ chars) are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await saveFaqAdmin(editingFaq);
      setFaqs((prev) => {
        const exists = prev.some((f) => f.id === saved.id);
        const next = exists
          ? prev.map((f) => (f.id === saved.id ? saved : f))
          : [...prev, saved];
        return next.sort((a, b) => a.orderIndex - b.orderIndex);
      });
      setEditingFaq(null);
      setNotice('Saved FAQ item to Firestore.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save FAQ.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    setError(null);
    try {
      await deleteFaqAdmin(id);
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      setConfirmDeleteKey(null);
      setNotice('FAQ deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete FAQ.'));
    }
  };

  return (
    <section className="qs-card rounded-2xl p-6 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('pricing')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'pricing'
                ? 'bg-[#0A1931] text-white'
                : 'border border-[#E5E9F0] bg-white text-[#555555] hover:text-[#0A1931]'
            }`}
          >
            <BadgeDollarSign className="h-4 w-4 text-[#00C2A8]" />
            <span>Pricing Plans ({plans.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('testimonials')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'testimonials'
                ? 'bg-[#0A1931] text-white'
                : 'border border-[#E5E9F0] bg-white text-[#555555] hover:text-[#0A1931]'
            }`}
          >
            <MessageSquareQuote className="h-4 w-4 text-[#00C2A8]" />
            <span>Testimonials ({testimonials.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('faqs')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'faqs'
                ? 'bg-[#0A1931] text-white'
                : 'border border-[#E5E9F0] bg-white text-[#555555] hover:text-[#0A1931]'
            }`}
          >
            <HelpCircle className="h-4 w-4 text-[#00C2A8]" />
            <span>FAQs ({faqs.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {subTab === 'pricing' ? (
            <button
              type="button"
              onClick={() =>
                setEditingPlan({
                  id: '',
                  name: '',
                  priceLabel: 'Rs 50,000',
                  billingNote: '',
                  description: '',
                  features: [''],
                  ctaLabel: 'Choose Plan',
                  popular: false,
                  orderIndex: plans.length + 1,
                  published: true,
                })
              }
              className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Plan</span>
            </button>
          ) : subTab === 'testimonials' ? (
            <button
              type="button"
              onClick={() =>
                setEditingTestimonial({
                  id: '',
                  clientName: '',
                  businessName: '',
                  quote: '',
                  rating: 5,
                  initials: '',
                  orderIndex: testimonials.length + 1,
                  published: true,
                })
              }
              className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Review</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setEditingFaq({
                  id: '',
                  question: '',
                  answer: '',
                  orderIndex: faqs.length + 1,
                  published: true,
                })
              }
              className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add FAQ</span>
            </button>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAll()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs font-medium text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#00C2A8] ${
                loading ? 'animate-spin' : ''
              }`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#00C2A8]/35 bg-[#00C2A8]/10 p-3.5 text-xs font-medium text-[#0A1931]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00C2A8]" />
          <span>{notice}</span>
        </div>
      )}

      {/* PRICING TAB */}
      {subTab === 'pricing' && (
        <div className="space-y-5">
          {editingPlan && (
            <form
              onSubmit={handleSavePlan}
              className="rounded-2xl border border-[#00C2A8]/40 bg-[#F4F6F8] p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#0A1931]">
                {editingPlan.id ? `Edit Plan: ${editingPlan.name}` : 'New Pricing Plan'}
              </h3>

              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editingPlan.name}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, name: e.target.value })
                  }
                  placeholder="Plan Name (e.g. Business Website) *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={editingPlan.priceLabel}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      priceLabel: e.target.value,
                    })
                  }
                  placeholder="Price Label (e.g. Rs 75,000) *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editingPlan.orderIndex}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      orderIndex: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="Display Order"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  maxLength={120}
                  value={editingPlan.billingNote || ''}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      billingNote: e.target.value,
                    })
                  }
                  placeholder="Billing Note (e.g. Most Popular · Complete package)"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={editingPlan.ctaLabel}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, ctaLabel: e.target.value })
                  }
                  placeholder="Button Label *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
              </div>

              <textarea
                rows={2}
                required
                maxLength={400}
                value={editingPlan.description}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, description: e.target.value })
                }
                placeholder="Short plan description *"
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

              <textarea
                rows={4}
                value={editingPlan.features.join('\n')}
                onChange={(e) =>
                  setEditingPlan({
                    ...editingPlan,
                    features: e.target.value.split('\n'),
                  })
                }
                placeholder="Features included (one per line)"
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

              <div className="flex flex-wrap gap-6 text-xs font-medium text-[#0A1931]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlan.popular}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, popular: e.target.checked })
                    }
                    className="accent-[#00C2A8]"
                  />
                  <span>Highlight in Navy (Most Popular)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlan.published}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        published: e.target.checked,
                      })
                    }
                    className="accent-[#00C2A8]"
                  />
                  <span>Published on Website</span>
                </label>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Plan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-4 text-xs font-medium text-[#555555] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {plans.length === 0 ? (
            <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-8 text-center text-sm text-[#555555]">
              No pricing plans in Firestore yet. Click &ldquo;Sync All Agency
              Content&rdquo; on Overview or &ldquo;Add Plan&rdquo;.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {plans.map((p) => (
                <article
                  key={p.id}
                  className={`rounded-xl border p-5 ${
                    p.popular
                      ? 'border-[#00C2A8] bg-[#0A1931] text-white'
                      : 'border-[#E5E9F0] bg-[#F4F6F8] text-[#0A1931]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#00C2A8]">
                    #{p.orderIndex} · {p.popular ? 'Most Popular' : 'Standard'} ·{' '}
                    {p.published ? 'Published' : 'Hidden'}
                  </p>
                  <h3
                    className={`mt-1.5 font-display text-base font-bold ${
                      p.popular ? 'text-white' : 'text-[#0A1931]'
                    }`}
                  >
                    {p.name}
                  </h3>
                  <p className="mt-1 font-display text-xl font-bold text-[#00C2A8]">
                    {p.priceLabel}
                  </p>
                  <p
                    className={`mt-2 text-xs line-clamp-2 ${
                      p.popular ? 'text-slate-300' : 'text-[#555555]'
                    }`}
                  >
                    {p.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPlan(p)}
                      className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `pln:${p.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeletePlan(p.id)}
                          className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`pln:${p.id}`)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {subTab === 'testimonials' && (
        <div className="space-y-5">
          {editingTestimonial && (
            <form
              onSubmit={handleSaveTestimonial}
              className="rounded-2xl border border-[#00C2A8]/40 bg-[#F4F6F8] p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#0A1931]">
                {editingTestimonial.id ? 'Edit Testimonial' : 'Add Client Review'}
              </h3>

              <div className="grid gap-4 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editingTestimonial.clientName}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      clientName: e.target.value,
                    })
                  }
                  placeholder="Client Name *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editingTestimonial.businessName}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      businessName: e.target.value,
                    })
                  }
                  placeholder="Business & City *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="text"
                  maxLength={6}
                  value={editingTestimonial.initials}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      initials: e.target.value,
                    })
                  }
                  placeholder="Initials (e.g. TM)"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={editingTestimonial.rating}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      rating: Number(e.target.value) || 5,
                    })
                  }
                  placeholder="Stars (1-5)"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
              </div>

              <textarea
                rows={3}
                required
                maxLength={800}
                value={editingTestimonial.quote}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    quote: e.target.value,
                  })
                }
                placeholder="Client quote (min 10 chars) *"
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0A1931] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingTestimonial.published}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      published: e.target.checked,
                    })
                  }
                  className="accent-[#00C2A8]"
                />
                <span>Published in carousel</span>
              </label>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Review</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTestimonial(null)}
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-4 text-xs font-medium text-[#555555] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {testimonials.length === 0 ? (
            <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-8 text-center text-sm text-[#555555]">
              No testimonials in Firestore yet. Click &ldquo;Sync All Agency
              Content&rdquo; on Overview or &ldquo;Add Review&rdquo;.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-5"
                >
                  <p className="text-xs font-bold text-[#00C2A8]">
                    {t.rating} Stars · {t.published ? 'Published' : 'Hidden'}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#0A1931]">
                    {t.clientName}
                  </h3>
                  <p className="text-xs font-medium text-[#555555]">
                    {t.businessName}
                  </p>
                  <p className="mt-2 text-xs text-[#555555] line-clamp-3">
                    &ldquo;{t.quote}&rdquo;
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTestimonial(t)}
                      className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `tst:${t.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTestimonial(t.id)}
                          className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`tst:${t.id}`)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FAQS TAB */}
      {subTab === 'faqs' && (
        <div className="space-y-5">
          {editingFaq && (
            <form
              onSubmit={handleSaveFaq}
              className="rounded-2xl border border-[#00C2A8]/40 bg-[#F4F6F8] p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#0A1931]">
                {editingFaq.id ? 'Edit FAQ' : 'Add FAQ Item'}
              </h3>

              <div className="grid gap-4 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={editingFaq.question}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, question: e.target.value })
                  }
                  placeholder="Question (min 5 chars) *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931] sm:col-span-3"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editingFaq.orderIndex}
                  onChange={(e) =>
                    setEditingFaq({
                      ...editingFaq,
                      orderIndex: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="Order"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
              </div>

              <textarea
                rows={3}
                required
                maxLength={1500}
                value={editingFaq.answer}
                onChange={(e) =>
                  setEditingFaq({ ...editingFaq, answer: e.target.value })
                }
                placeholder="Answer (min 10 chars) *"
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0A1931] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingFaq.published}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, published: e.target.checked })
                  }
                  className="accent-[#00C2A8]"
                />
                <span>Published publicly</span>
              </label>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save FAQ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingFaq(null)}
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-4 text-xs font-medium text-[#555555] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {faqs.length === 0 ? (
            <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-8 text-center text-sm text-[#555555]">
              No FAQs stored in Firestore yet. Click &ldquo;Sync All Agency
              Content&rdquo; on Overview or &ldquo;Add FAQ&rdquo;.
            </div>
          ) : (
            <div className="space-y-3">
              {faqs.map((f) => (
                <article
                  key={f.id}
                  className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#00C2A8]">
                        Order #{f.orderIndex} ·{' '}
                        {f.published ? 'Published' : 'Hidden'}
                      </p>
                      <h3 className="mt-1 font-display text-sm font-bold text-[#0A1931]">
                        {f.question}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#555555]">
                        {f.answer}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingFaq(f)}
                        className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteKey === `faq:${f.id}` ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleDeleteFaq(f.id)}
                            className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(`faq:${f.id}`)}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
