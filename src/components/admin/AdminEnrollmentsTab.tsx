import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  fetchAllEnrollmentsAdmin,
  updateEnrollmentAdmin,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import type {
  EnrollmentRecord,
  EnrollmentStatus,
  PaymentStatus,
} from '../../types/content';

const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  completed: 'Completed',
};

const ENROLLMENT_BADGE_STYLE: Record<EnrollmentStatus, string> = {
  pending: 'bg-[#FEF7E0] text-[#B06000]',
  approved: 'bg-[#E8F0FE] text-[#174EA6]',
  completed: 'bg-[#E6F4EA] text-[#188038]',
  rejected: 'bg-[#FCE8E6] text-[#D93025]',
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  not_required: 'Not Required',
  pending: 'Pending',
  verified: 'Verified',
  waived: 'Waived',
};

export function AdminEnrollmentsTab() {
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | EnrollmentStatus>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<EnrollmentStatus>('approved');
  const [draftPaymentStatus, setDraftPaymentStatus] =
    useState<PaymentStatus>('not_required');
  const [draftPaymentRef, setDraftPaymentRef] = useState('');
  const [draftRemarks, setDraftRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAllEnrollmentsAdmin();
      setEnrollments(rows);
    } catch (err) {
      setError(
        getReadableErrorMessage(err, 'Unable to load student enrolments.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const startEdit = (item: EnrollmentRecord) => {
    setEditingId(item.id);
    setDraftStatus(item.status);
    setDraftPaymentStatus(item.paymentStatus);
    setDraftPaymentRef(item.paymentReference || '');
    setDraftRemarks(item.adminRemarks || '');
    setSavedNotice(null);
  };

  const handleSave = async (enrollmentId: string) => {
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      await updateEnrollmentAdmin(enrollmentId, {
        status: draftStatus,
        paymentStatus: draftPaymentStatus,
        paymentReference: draftPaymentRef,
        adminRemarks: draftRemarks,
      });
      setEnrollments((prev) =>
        prev.map((row) =>
          row.id === enrollmentId
            ? {
                ...row,
                status: draftStatus,
                paymentStatus: draftPaymentStatus,
                paymentReference: draftPaymentRef.trim(),
                adminRemarks: draftRemarks.trim(),
              }
            : row
        )
      );
      setEditingId(null);
      setSavedNotice('Student enrolment updated in Firestore.');
    } catch (err) {
      setError(
        getReadableErrorMessage(err, 'Failed to update enrolment record.')
      );
    } finally {
      setSaving(false);
    }
  };

  const filtered =
    statusFilter === 'all'
      ? enrollments
      : enrollments.filter((e) => e.status === statusFilter);

  const editingItem = enrollments.find((e) => e.id === editingId) || null;

  return (
    <section className="g-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 text-[#4285F4]" />
          <h2 className="text-lg font-semibold text-[#202124]">
            Course Enrolments ({enrollments.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'pending', 'approved', 'rejected', 'completed'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#4285F4] text-white font-semibold'
                    : 'border border-[#DADCE0] bg-white text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {st === 'all' ? 'All' : ENROLLMENT_STATUS_LABELS[st]}
              </button>
            )
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadData()}
            className="g-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#4285F4] ${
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
          className="flex items-start gap-2.5 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-3.5 text-xs text-[#188038]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {editingItem && (
        <div className="rounded-xl border border-[#AECBFA] bg-[#F8FAFD] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#174EA6]">
                Review Enrolment Request
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#202124]">
                {editingItem.studentName} ({editingItem.studentEmail}) ·{' '}
                {editingItem.courseTitle}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Enrolment Status
              </label>
              <select
                value={draftStatus}
                onChange={(e) =>
                  setDraftStatus(e.target.value as EnrollmentStatus)
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Payment Status
              </label>
              <select
                value={draftPaymentStatus}
                onChange={(e) =>
                  setDraftPaymentStatus(e.target.value as PaymentStatus)
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              >
                <option value="not_required">Not Required</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="waived">Waived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Payment Reference
              </label>
              <input
                type="text"
                maxLength={120}
                value={draftPaymentRef}
                onChange={(e) => setDraftPaymentRef(e.target.value)}
                placeholder="Receipt / reference ID"
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#202124]">
              Admin Remarks (visible to student)
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={draftRemarks}
              onChange={(e) => setDraftRemarks(e.target.value)}
              placeholder="Optional welcome note, batch timing, or follow-up details..."
              className="mt-1 w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(editingItem.id)}
              className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Update</span>
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="g-btn-secondary inline-flex min-h-[38px] items-center rounded-lg px-3.5 py-1.5 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
          Loading enrolments...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-10 text-center">
          <p className="text-base font-medium text-[#202124]">
            No enrolment requests in this filter
          </p>
          <p className="mt-1.5 text-xs text-[#5F6368]">
            Requests submitted by students on Course Detail pages appear here for
            approval.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#DADCE0]">
          <table className="min-w-full divide-y divide-[#DADCE0] text-left text-xs">
            <thead className="bg-[#F8FAFD] text-[#5F6368]">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0] bg-white">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFD] transition-colors">
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-semibold text-[#202124]">
                      {item.studentName}
                    </p>
                    <p className="text-[#5F6368]">{item.studentEmail}</p>
                    {item.note && (
                      <p className="mt-1 text-[11px] text-[#5F6368]">
                        Note: {item.note}
                      </p>
                    )}
                    {item.adminRemarks && (
                      <p className="mt-1 text-[11px] text-[#174EA6]">
                        Remarks: {item.adminRemarks}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top font-medium text-[#202124]">
                    {item.courseTitle}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 font-semibold ${ENROLLMENT_BADGE_STYLE[item.status]}`}
                    >
                      {ENROLLMENT_STATUS_LABELS[item.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top text-[#5F6368]">
                    <span>{PAYMENT_STATUS_LABELS[item.paymentStatus]}</span>
                    {item.paymentReference && (
                      <span className="mt-0.5 block font-mono text-[11px]">
                        Ref: {item.paymentReference}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top text-right">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-3 py-1 text-xs font-semibold"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
