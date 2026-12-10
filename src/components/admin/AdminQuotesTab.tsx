import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deleteInquiryAdmin,
  updateInquiryAdminStatus,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import {
  createLeadsSheet,
  getSpreadsheetMetadata,
  readSheetRows,
  syncAdminInquiriesToSheet,
  type SheetRowsPreview,
  type SpreadsheetSummary,
} from '../../lib/googleSheets';
import type { InquiryRecord, InquiryStatus } from '../../types/content';

interface AdminQuotesTabProps {
  inquiries: InquiryRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onInquiriesChange: (next: InquiryRecord[]) => void;
}

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  responded: 'Responded',
  closed: 'Closed',
};

const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: 'bg-[#00C2A8]/15 text-[#007D6C]',
  in_progress: 'bg-amber-100 text-amber-800',
  responded: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-slate-200 text-slate-700',
};

type PendingLeadsSheetConfirm =
  | { type: 'create' }
  | { type: 'sync'; sheet: SpreadsheetSummary; tabTitle: string };

export function AdminQuotesTab({
  inquiries,
  loading,
  onRefresh,
  onInquiriesChange,
}: AdminQuotesTabProps) {
  const { googleSheetsToken, signInWithGoogle } = useAuth();
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Google Sheets "QuettaSoft - Leads" sync state
  const [showSheetsPanel, setShowSheetsPanel] = useState(false);
  const [sheetUrlInput, setSheetUrlInput] = useState('');
  const [activeSheet, setActiveSheet] = useState<SpreadsheetSummary | null>(null);
  const [selectedTab, setSelectedTab] = useState('');
  const [sheetPreview, setSheetPreview] = useState<SheetRowsPreview | null>(null);
  const [exportBusy, setExportBusy] = useState(false);
  const [connectingSheets, setConnectingSheets] = useState(false);
  const [pendingConfirm, setPendingConfirm] =
    useState<PendingLeadsSheetConfirm | null>(null);

  const filtered = inquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        (inq.interest || '').toLowerCase().includes(q) ||
        (inq.budget || '').toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q))
    );
  });

  const handleStartEdit = (item: InquiryRecord) => {
    setEditingId(item.id);
    setDraftStatus(item.status);
    setDraftNotes(item.adminNotes || '');
    setNotice(null);
    setError(null);
  };

  const handleSave = async (inquiryId: string) => {
    setSavingId(inquiryId);
    setError(null);
    setNotice(null);
    try {
      await updateInquiryAdminStatus(inquiryId, draftStatus, draftNotes);
      onInquiriesChange(
        inquiries.map((item) =>
          item.id === inquiryId
            ? { ...item, status: draftStatus, adminNotes: draftNotes.trim() }
            : item
        )
      );
      setEditingId(null);
      setNotice('Quote status & notes updated in Cloud Firestore.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to update quote status.'));
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (inquiryId: string) => {
    setSavingId(inquiryId);
    setError(null);
    setNotice(null);
    try {
      await deleteInquiryAdmin(inquiryId);
      onInquiriesChange(inquiries.filter((item) => item.id !== inquiryId));
      setConfirmDeleteId(null);
      setNotice('Quote deleted from Firestore.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete quote.'));
    } finally {
      setSavingId(null);
    }
  };

  const handleConnectSheets = async () => {
    setError(null);
    setConnectingSheets(true);
    try {
      const res = await signInWithGoogle();
      if (!res.accessToken) {
        setError(
          'Google Sheets permission was not granted. Please authorize Google Sheets when signing in.'
        );
      } else {
        setNotice('Google Sheets connected for this session.');
      }
    } catch (err) {
      setError(
        getReadableErrorMessage(err, 'Unable to authorize Google Sheets access.')
      );
    } finally {
      setConnectingSheets(false);
    }
  };

  const handleLoadExistingSheet = async (e: FormEvent) => {
    e.preventDefault();
    if (!googleSheetsToken) return;
    setExportBusy(true);
    setError(null);
    setNotice(null);
    try {
      const meta = await getSpreadsheetMetadata(googleSheetsToken, sheetUrlInput);
      const firstTab = meta.sheetTitles[0] || '';
      setActiveSheet(meta);
      setSelectedTab(firstTab);
      if (firstTab) {
        const preview = await readSheetRows(
          googleSheetsToken,
          meta.spreadsheetId,
          firstTab
        );
        setSheetPreview(preview);
      } else {
        setSheetPreview(null);
      }
      setNotice(`Connected to "${meta.title}" (${firstTab || 'No tabs found'}).`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to open that Google Sheet.'
      );
    } finally {
      setExportBusy(false);
    }
  };

  const executeConfirmedSheetAction = async () => {
    if (!pendingConfirm || !googleSheetsToken) return;
    const action = pendingConfirm;
    setPendingConfirm(null);
    setExportBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (action.type === 'create') {
        const sheet = await createLeadsSheet(
          googleSheetsToken,
          'QuettaSoft - Leads'
        );
        const tab = sheet.sheetTitles[0] || 'Leads';
        const synced = await syncAdminInquiriesToSheet(
          googleSheetsToken,
          sheet.spreadsheetId,
          tab,
          filtered
        );
        setActiveSheet(sheet);
        setSelectedTab(tab);
        setSheetUrlInput(sheet.spreadsheetUrl);
        setSheetPreview(
          await readSheetRows(googleSheetsToken, sheet.spreadsheetId, tab)
        );
        setNotice(
          `Created "QuettaSoft - Leads" and synced ${synced.updatedRows} lead(s) (Date, Name, email, Phone, Service, Budget).`
        );
      } else {
        const synced = await syncAdminInquiriesToSheet(
          googleSheetsToken,
          action.sheet.spreadsheetId,
          action.tabTitle,
          filtered
        );
        setSheetPreview(
          await readSheetRows(
            googleSheetsToken,
            action.sheet.spreadsheetId,
            action.tabTitle
          )
        );
        setNotice(
          `Synced ${synced.updatedRows} lead(s) into "${action.sheet.title}" (${action.tabTitle}).`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to sync leads to Google Sheets.'
      );
    } finally {
      setExportBusy(false);
    }
  };

  const toWhatsAppUrl = (phone: string, name: string, interest?: string) => {
    const digits = phone.replace(/[^\d]/g, '');
    const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
    const text = `Assalam-o-Alaikum ${name}, following up on your QuettaSoft enquiry${interest ? ` regarding ${interest}` : ''}.`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section className="qs-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2.5">
          <Inbox className="h-5 w-5 text-[#00C2A8]" />
          <h2 className="font-display text-lg font-bold text-[#0A1931]">
            Quotes &amp; Leads ({inquiries.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#555555]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email, service..."
              className="h-9 w-56 rounded-lg border border-[#E5E9F0] bg-[#F4F6F8] pl-8 pr-3 text-xs text-[#0A1931] focus:border-[#00C2A8] focus:bg-white focus:outline-none"
            />
          </div>

          {(['all', 'new', 'in_progress', 'responded', 'closed'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0A1931] text-white'
                    : 'border border-[#E5E9F0] bg-white text-[#555555] hover:text-[#0A1931]'
                }`}
              >
                {st === 'all' ? 'All' : STATUS_LABELS[st]}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => setShowSheetsPanel((prev) => !prev)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer transition-colors ${
              showSheetsPanel
                ? 'border-emerald-500 bg-emerald-600 text-white'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>QuettaSoft - Leads Sheet</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => void onRefresh()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-medium text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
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

      {showSheetsPanel && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-[#0A1931]">
                Google Sheets Leads Sync (Date, Name, email, Phone, Service, Budget)
              </h3>
              <p className="mt-0.5 text-xs text-[#555555]">
                Create a new &ldquo;QuettaSoft - Leads&rdquo; spreadsheet or paste
                your existing Google Sheet URL/ID to sync these {filtered.length}{' '}
                lead(s).
              </p>
            </div>

            {!googleSheetsToken && (
              <button
                type="button"
                disabled={connectingSheets}
                onClick={() => void handleConnectSheets()}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0A1931] px-4 text-xs font-semibold text-white hover:bg-[#00C2A8] transition-colors cursor-pointer"
              >
                {connectingSheets && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Connect Google Sheets</span>
              </button>
            )}
          </div>

          {googleSheetsToken && (
            <div className="grid gap-3 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <button
                  type="button"
                  disabled={exportBusy}
                  onClick={() => setPendingConfirm({ type: 'create' })}
                  className="qs-btn-teal flex h-10 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create &ldquo;QuettaSoft - Leads&rdquo; Sheet</span>
                </button>
              </div>

              <form
                onSubmit={handleLoadExistingSheet}
                className="flex flex-col gap-2 sm:flex-row lg:col-span-8"
              >
                <input
                  type="text"
                  value={sheetUrlInput}
                  onChange={(e) => setSheetUrlInput(e.target.value)}
                  placeholder="Paste your QuettaSoft - Leads Google Sheet URL or ID..."
                  className="h-10 flex-1 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931] focus:border-[#00C2A8] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={exportBusy || !sheetUrlInput.trim()}
                  className="h-10 rounded-xl bg-[#0A1931] px-4 text-xs font-semibold text-white hover:bg-[#00C2A8] disabled:opacity-50 cursor-pointer"
                >
                  Load Sheet
                </button>
              </form>
            </div>
          )}

          {activeSheet && (
            <div className="rounded-xl border border-[#E5E9F0] bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#007D6C]">
                    Spreadsheet: {activeSheet.title} · Tab: {selectedTab}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSheet.sheetTitles.length > 1 && (
                    <select
                      aria-label="Select worksheet tab"
                      value={selectedTab}
                      onChange={(e) => {
                        const tab = e.target.value;
                        setSelectedTab(tab);
                        if (googleSheetsToken) {
                          void readSheetRows(
                            googleSheetsToken,
                            activeSheet.spreadsheetId,
                            tab
                          )
                            .then(setSheetPreview)
                            .catch((err) =>
                              setError(
                                err instanceof Error
                                  ? err.message
                                  : 'Unable to read worksheet tab.'
                              )
                            );
                        }
                      }}
                      className="h-8 rounded-lg border border-[#E5E9F0] bg-[#F4F6F8] px-2.5 text-xs font-semibold text-[#0A1931]"
                    >
                      {activeSheet.sheetTitles.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}

                  <a
                    href={activeSheet.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E9F0] px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8]"
                  >
                    <span>Open Sheet</span>
                    <ExternalLink className="h-3 w-3 text-[#00C2A8]" />
                  </a>

                  <button
                    type="button"
                    disabled={exportBusy || !selectedTab}
                    onClick={() =>
                      setPendingConfirm({
                        type: 'sync',
                        sheet: activeSheet,
                        tabTitle: selectedTab,
                      })
                    }
                    className="qs-btn-teal inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold cursor-pointer"
                  >
                    {exportBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                    )}
                    <span>Sync {filtered.length} Lead(s)</span>
                  </button>
                </div>
              </div>

              {sheetPreview && sheetPreview.rows.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5E9F0] bg-[#F4F6F8] text-[#0A1931]">
                        {sheetPreview.rows[0].map((col, idx) => (
                          <th key={idx} className="whitespace-nowrap px-3 py-2 font-semibold">
                            {col || `Col ${idx + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E9F0]">
                      {sheetPreview.rows.slice(1, 10).map((row, rIdx) => (
                        <tr key={rIdx} className="text-[#555555]">
                          {sheetPreview.rows[0].map((_, cIdx) => (
                            <td key={cIdx} className="max-w-[180px] truncate px-3 py-1.5">
                              {row[cIdx] ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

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
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00C2A8]/35 bg-[#00C2A8]/10 p-3.5 text-xs font-medium text-[#0A1931]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00C2A8]" />
            <span>{notice}</span>
          </div>
          {activeSheet && (
            <a
              href={activeSheet.spreadsheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#007D6C] hover:underline"
            >
              <span>Open Google Sheet</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-8 text-center text-sm text-[#555555]">
          Loading quotes from Cloud Firestore...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-10 text-center">
          <p className="font-display text-base font-semibold text-[#0A1931]">
            No quote requests match this filter
          </p>
          <p className="mt-1.5 text-xs text-[#555555]">
            Enquiries submitted on the homepage &ldquo;Get a Quote&rdquo; form
            will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <article
              key={inq.id}
              className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-md px-2.5 py-0.5 font-semibold ${STATUS_STYLE[inq.status]}`}
                    >
                      {STATUS_LABELS[inq.status]}
                    </span>
                    <span className="font-semibold text-[#0A1931]">
                      {inq.inquiryType}
                    </span>
                    {inq.interest && (
                      <span className="rounded-md bg-white px-2 py-0.5 font-medium text-[#0A1931] border border-[#E5E9F0]">
                        {inq.interest}
                      </span>
                    )}
                    {inq.budget && (
                      <span className="rounded-md bg-[#00C2A8]/12 px-2 py-0.5 font-semibold text-[#007D6C]">
                        Budget: {inq.budget}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-[#0A1931]">
                    {inq.name}{' '}
                    <span className="font-sans text-xs font-normal text-[#555555]">
                      ({inq.email})
                    </span>
                  </h3>

                  {(inq.phone || inq.organization) && (
                    <p className="mt-1 text-xs text-[#555555] tabular-nums">
                      {[inq.phone, inq.organization].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {inq.phone && (
                    <a
                      href={toWhatsAppUrl(inq.phone, inq.name, inq.interest)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#00C2A8]/15 px-3 text-xs font-semibold text-[#007D6C] hover:bg-[#00C2A8] hover:text-white transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}

                  {editingId !== inq.id && (
                    <button
                      type="button"
                      onClick={() => handleStartEdit(inq)}
                      className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                    >
                      Update Status
                    </button>
                  )}

                  {confirmDeleteId === inq.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={savingId === inq.id}
                        onClick={() => void handleDelete(inq.id)}
                        className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(inq.id)}
                      aria-label={`Delete quote from ${inq.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line rounded-xl bg-white p-4 text-sm leading-relaxed text-[#0A1931] border border-[#E5E9F0]">
                {inq.message}
              </p>

              {inq.adminNotes && editingId !== inq.id && (
                <p className="mt-3 rounded-lg bg-[#0A1931]/5 px-3.5 py-2 text-xs text-[#0A1931]">
                  <span className="font-semibold">Admin Note:</span> {inq.adminNotes}
                </p>
              )}

              {editingId === inq.id && (
                <div className="mt-4 space-y-3 rounded-xl border border-[#00C2A8]/40 bg-white p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#0A1931]">
                        Status
                      </label>
                      <select
                        value={draftStatus}
                        onChange={(e) =>
                          setDraftStatus(e.target.value as InquiryStatus)
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="responded">Responded</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0A1931]">
                      Internal Follow-up Notes
                    </label>
                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Quotation sent, call scheduled..."
                      className="mt-1 w-full rounded-lg border border-[#E5E9F0] bg-[#F4F6F8] p-2.5 text-xs text-[#0A1931]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={savingId === inq.id}
                      onClick={() => void handleSave(inq.id)}
                      className="qs-btn-teal inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold cursor-pointer"
                    >
                      {savingId === inq.id && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      <span>Save Changes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3.5 text-xs font-medium text-[#555555] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-export-sheet-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3
              id="admin-export-sheet-title"
              className="font-display text-lg font-bold text-[#0A1931]"
            >
              {pendingConfirm.type === 'create'
                ? 'Create "QuettaSoft - Leads" Google Sheet?'
                : 'Sync Leads to Google Sheet?'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              {pendingConfirm.type === 'create'
                ? `This will create a new "QuettaSoft - Leads" spreadsheet in your Google Drive with columns Date, Name, email, Phone, Service, Budget and sync ${filtered.length} lead(s).`
                : `This will write ${filtered.length} lead(s) (columns Date, Name, email, Phone, Service, Budget) into "${pendingConfirm.sheet.title}" (tab "${pendingConfirm.tabTitle}", range A1:F${Math.max(2, filtered.length + 1)}).`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="h-10 rounded-xl border border-[#E5E9F0] px-4 text-xs font-semibold text-[#555555] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void executeConfirmedSheetAction()}
                className="qs-btn-teal h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer"
              >
                Confirm &amp; Sync
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
