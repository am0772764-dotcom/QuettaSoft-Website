import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  HeadphonesIcon,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BRAND_INFO, SERVICE_SELECT_OPTIONS } from '../data/siteContent';
import {
  createProjectRequest,
  fetchUserProjectRequests,
  markProjectRequestsSynced,
} from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';
import {
  createProjectTrackerSheet,
  getSpreadsheetMetadata,
  readSheetRows,
  syncProjectRequestsToSheet,
  type SheetRowsPreview,
  type SpreadsheetSummary,
} from '../lib/googleSheets';
import type { ProjectRequestRecord, ProjectRequestStatus } from '../types/content';

const BUDGET_OPTIONS = [
  'Under Rs 25,000',
  'Rs 25,000 – Rs 55,000',
  'Rs 55,000 – Rs 100,000',
  'Rs 100,000+',
  'Custom / Discuss First',
];

const STATUS_STYLE: Record<ProjectRequestStatus, { label: string; classes: string }> = {
  pending: {
    label: 'Pending Review',
    classes:
      'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  in_review: {
    label: 'In Review',
    classes:
      'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  },
  approved: {
    label: 'Approved',
    classes:
      'bg-[#00C2A8]/15 text-[#007D6C] dark:bg-[#00C2A8]/20 dark:text-[#00C2A8]',
  },
  completed: {
    label: 'Completed',
    classes:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
};

function GoogleGIcon() {
  return (
    <svg viewBox="0 0 24 24" className="gsi-material-button-icon" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

type PendingSheetConfirm =
  | { type: 'create'; title: string }
  | { type: 'sync'; sheet: SpreadsheetSummary; tabTitle: string };

export function DashboardPage() {
  usePageMeta({
    title: 'Client Dashboard | QuettaSoft',
    description:
      'Manage your QuettaSoft project requests, profile, direct startup support, and Google Sheets synchronization.',
    noIndex: true,
  });

  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    authReady,
    firebaseUser,
    profile,
    isAdmin,
    googleSheetsToken,
    signInWithGoogle,
    signOut,
    updateOwnProfile,
  } = useAuth();

  // Projects state
  const [projects, setProjects] = useState<ProjectRequestRecord[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [projectType, setProjectType] = useState(SERVICE_SELECT_OPTIONS[0]);
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [message, setMessage] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);

  // Profile edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftOrg, setDraftOrg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Google Sheets state
  const [connectingSheets, setConnectingSheets] = useState(false);
  const [sheetUrlInput, setSheetUrlInput] = useState('');
  const [activeSheet, setActiveSheet] = useState<SpreadsheetSummary | null>(null);
  const [selectedTabTitle, setSelectedTabTitle] = useState('');
  const [sheetPreview, setSheetPreview] = useState<SheetRowsPreview | null>(null);
  const [sheetBusy, setSheetBusy] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingSheetConfirm | null>(
    null
  );

  const loadProjects = useCallback(async () => {
    if (!firebaseUser) return;
    setLoadingProjects(true);
    setProjectsError(null);
    try {
      const items = await fetchUserProjectRequests(firebaseUser.uid);
      setProjects(items);
    } catch (err) {
      setProjectsError(
        getReadableErrorMessage(err, 'Could not load your project requests.')
      );
    } finally {
      setLoadingProjects(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (authReady && firebaseUser) {
      void loadProjects();
    }
  }, [authReady, firebaseUser, loadProjects]);

  useEffect(() => {
    if (profile || firebaseUser) {
      setDraftName(profile?.displayName || firebaseUser?.displayName || '');
      setDraftPhone(profile?.phone || '');
      setDraftOrg(profile?.organization || '');
    }
  }, [profile, firebaseUser]);

  if (!authReady) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F4F6F8] dark:bg-[#06101F]">
        <div className="flex items-center gap-3 rounded-2xl border border-[#E5E9F0] bg-white px-6 py-4 text-sm font-medium text-[#0A1931] shadow-sm dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-white">
          <Loader2 className="h-5 w-5 animate-spin text-[#00C2A8]" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  const displayName =
    profile?.displayName ||
    firebaseUser.displayName ||
    firebaseUser.email?.split('@')[0] ||
    'Client';
  const avatarLetter = (displayName.trim()[0] || 'Q').toUpperCase();
  const memberSince = firebaseUser.metadata?.creationTime
    ? new Date(firebaseUser.metadata.creationTime).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Recently joined';

  const handleLogout = async () => {
    try {
      await signOut();
      showToast('Logged out successfully.');
      navigate('/', { replace: true });
    } catch {
      showToast('Could not log out. Please try again.', 'error');
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_INFO.email);
      showToast(`Email copied: ${BRAND_INFO.email}`);
    } catch {
      showToast(BRAND_INFO.email);
    }
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      showToast('Please describe your idea (at least 10 characters).', 'error');
      return;
    }
    setSubmittingRequest(true);
    try {
      const created = await createProjectRequest({
        userId: firebaseUser.uid,
        userName: displayName,
        userEmail: firebaseUser.email || '',
        projectType,
        budget,
        message,
      });
      setProjects((prev) => [created, ...prev]);
      setMessage('');
      setShowRequestForm(false);
      showToast('Project request submitted! We reply within 1 hour.');
    } catch (err) {
      showToast(
        getReadableErrorMessage(err, 'Failed to submit project request.'),
        'error'
      );
    } finally {
      setSubmittingRequest(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateOwnProfile({
        displayName: draftName,
        phone: draftPhone,
        organization: draftOrg,
      });
      setEditingProfile(false);
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast(getReadableErrorMessage(err, 'Unable to update profile.'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleConnectGoogleSheets = async () => {
    setSheetError(null);
    setConnectingSheets(true);
    try {
      const { accessToken } = await signInWithGoogle();
      if (accessToken) {
        showToast('Google Sheets connected!');
      } else {
        setSheetError(
          'Signed in with Google, but no Sheets access token was granted. Please try connecting again and allow spreadsheet permissions.'
        );
      }
    } catch (err) {
      setSheetError(
        getReadableErrorMessage(err, 'Could not connect Google Sheets.')
      );
    } finally {
      setConnectingSheets(false);
    }
  };

  const handleLoadExistingSheet = async (e: FormEvent) => {
    e.preventDefault();
    if (!googleSheetsToken) return;
    setSheetError(null);
    setSheetBusy(true);
    try {
      const meta = await getSpreadsheetMetadata(googleSheetsToken, sheetUrlInput);
      const firstTab = meta.sheetTitles[0] || '';
      setActiveSheet(meta);
      setSelectedTabTitle(firstTab);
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
      showToast(`Loaded "${meta.title}"`);
    } catch (err) {
      setSheetError(
        err instanceof Error ? err.message : 'Unable to open Google Sheet.'
      );
    } finally {
      setSheetBusy(false);
    }
  };

  const executeConfirmedSheetAction = async () => {
    if (!pendingConfirm || !googleSheetsToken) return;
    const action = pendingConfirm;
    setPendingConfirm(null);
    setSheetError(null);
    setSheetBusy(true);

    try {
      if (action.type === 'create') {
        const created = await createProjectTrackerSheet(
          googleSheetsToken,
          action.title
        );
        const tabTitle = created.sheetTitles[0] || 'Project Requests';
        setActiveSheet(created);
        setSelectedTabTitle(tabTitle);
        setSheetUrlInput(created.spreadsheetUrl);

        if (projects.length > 0) {
          await syncProjectRequestsToSheet(
            googleSheetsToken,
            created.spreadsheetId,
            tabTitle,
            projects
          );
          await markProjectRequestsSynced(
            projects.map((p) => p.id),
            new Date().toISOString()
          );
          await loadProjects();
        } else {
          // Write header row cleanly on empty sheet
          await syncProjectRequestsToSheet(
            googleSheetsToken,
            created.spreadsheetId,
            tabTitle,
            []
          );
        }

        const preview = await readSheetRows(
          googleSheetsToken,
          created.spreadsheetId,
          tabTitle
        );
        setSheetPreview(preview);
        showToast('Google Sheet created and synced!');
      } else {
        const result = await syncProjectRequestsToSheet(
          googleSheetsToken,
          action.sheet.spreadsheetId,
          action.tabTitle,
          projects
        );
        if (projects.length > 0) {
          await markProjectRequestsSynced(
            projects.map((p) => p.id),
            new Date().toISOString()
          );
          await loadProjects();
        }
        const preview = await readSheetRows(
          googleSheetsToken,
          action.sheet.spreadsheetId,
          action.tabTitle
        );
        setSheetPreview(preview);
        showToast(`Synced ${result.updatedRows} project request(s) to Google Sheets!`);
      }
    } catch (err) {
      setSheetError(
        err instanceof Error ? err.message : 'Google Sheets operation failed.'
      );
    } finally {
      setSheetBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#F4F6F8] py-10 sm:py-14 dark:bg-[#06101F]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        {/* Top Dashboard Header Card */}
        <section className="rounded-3xl bg-[#0A1931] p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#00C2A8] font-display text-2xl font-bold text-white shadow-md"
              >
                {avatarLetter}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                  QuettaSoft Client Dashboard
                </p>
                <h1 className="mt-0.5 truncate font-display text-2xl font-bold text-white sm:text-3xl">
                  Welcome back, {displayName}!
                </h1>
                <p className="truncate text-sm text-slate-300">
                  {firebaseUser.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#00C2A8]/50 bg-[#00C2A8]/15 px-4 py-2 text-xs font-semibold text-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Portal</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </section>

        {/* Main 3 Dashboard Cards Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Card 1: My Projects */}
          <section className="qs-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#00C2A8]/12 text-[#00C2A8]">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0A1931] dark:text-white">
                    My Projects
                  </h2>
                  <p className="text-xs text-[#555555] dark:text-slate-400">
                    Submit project ideas and check live status updates
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRequestForm((prev) => !prev)}
                className="qs-btn-teal inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {showRequestForm ? (
                  <>
                    <X className="h-4 w-4" />
                    <span>Close Form</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Request a Project</span>
                  </>
                )}
              </button>
            </div>

            {showRequestForm && (
              <form
                onSubmit={handleCreateProject}
                className="mt-6 space-y-4 rounded-2xl border border-[#00C2A8]/40 bg-[#F4F6F8] p-5 dark:bg-[#112545]"
              >
                <h3 className="font-display text-sm font-bold text-[#0A1931] dark:text-white">
                  New Project Request
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="req-project-type"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                    >
                      Project Type
                    </label>
                    <select
                      id="req-project-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E9F0] bg-white px-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-white"
                    >
                      {SERVICE_SELECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="req-budget"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                    >
                      Estimated Budget
                    </label>
                    <select
                      id="req-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E9F0] bg-white px-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-white"
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="req-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A1931] dark:text-slate-200"
                  >
                    Project Details
                  </label>
                  <textarea
                    id="req-message"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your website, app, or software goals..."
                    className="mt-1.5 w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-white"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingRequest}
                    className="qs-btn-teal inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {submittingRequest ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Submit Request</span>
                  </button>
                </div>
              </form>
            )}

            {projectsError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{projectsError}</span>
              </div>
            )}

            <div className="mt-6">
              {loadingProjects ? (
                <div className="flex items-center justify-center rounded-2xl border border-[#E5E9F0] bg-[#F4F6F8] py-12 text-sm text-[#555555] dark:border-[#1E3354] dark:bg-[#112545] dark:text-slate-300">
                  <Loader2 className="mr-2.5 h-4 w-4 animate-spin text-[#00C2A8]" />
                  <span>Loading your project requests...</span>
                </div>
              ) : projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D3DBE6] bg-[#F4F6F8] p-8 text-center dark:border-[#2A4369] dark:bg-[#112545]">
                  <p className="font-display text-base font-bold text-[#0A1931] dark:text-white">
                    No projects yet
                  </p>
                  <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-[#555555] dark:text-slate-300">
                    Click &ldquo;Request a Project&rdquo; above to share your idea.
                    We&apos;ll send a free discussion reply within 1 hour.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {projects.map((item) => {
                    const badge = STATUS_STYLE[item.status] || STATUS_STYLE.pending;
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-[#E5E9F0] bg-[#F4F6F8] p-4 dark:border-[#1E3354] dark:bg-[#112545]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#0A1931] dark:text-white">
                            {item.projectType}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2">
                            {item.sheetSyncedAt && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <FileSpreadsheet className="h-3 w-3" />
                                Synced
                              </span>
                            )}
                            <span
                              className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                        </div>

                        <p className="mt-1.5 text-xs font-semibold text-[#00C2A8]">
                          Budget: {item.budget}
                        </p>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#555555] dark:text-slate-300">
                          {item.message}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Card 2 (My Profile) + Card 3 (Support) */}
          <div className="space-y-6 lg:col-span-5">
            {/* Card 2: My Profile */}
            <section className="qs-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#00C2A8]/12 text-[#00C2A8]">
                    <UserIcon className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0A1931] dark:text-white">
                    My Profile
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E9F0] px-3 py-1.5 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:text-slate-200 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#00C2A8]" />
                  <span>{editingProfile ? 'Cancel' : 'Edit'}</span>
                </button>
              </div>

              {editingProfile ? (
                <form onSubmit={handleSaveProfile} className="mt-5 space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#0A1931] dark:text-slate-200">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0A1931] dark:text-slate-200">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      placeholder="+92 3XX XXXXXXX"
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0A1931] dark:text-slate-200">
                      Business / Organization (Optional)
                    </label>
                    <input
                      type="text"
                      value={draftOrg}
                      onChange={(e) => setDraftOrg(e.target.value)}
                      placeholder="Your business name"
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="qs-btn-teal inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold cursor-pointer"
                  >
                    {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Save Profile</span>
                  </button>
                </form>
              ) : (
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5E9F0] pb-2.5 dark:border-[#1E3354]">
                    <dt className="text-xs text-[#555555] dark:text-slate-400">Name</dt>
                    <dd className="font-semibold text-[#0A1931] dark:text-white">
                      {displayName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5E9F0] pb-2.5 dark:border-[#1E3354]">
                    <dt className="text-xs text-[#555555] dark:text-slate-400">Email</dt>
                    <dd className="truncate font-medium text-[#0A1931] dark:text-slate-200">
                      {firebaseUser.email}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5E9F0] pb-2.5 dark:border-[#1E3354]">
                    <dt className="text-xs text-[#555555] dark:text-slate-400">Phone</dt>
                    <dd className="font-medium text-[#0A1931] dark:text-slate-200">
                      {profile?.phone || 'Not added yet'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-[#555555] dark:text-slate-400">
                      Member Since
                    </dt>
                    <dd className="font-medium text-[#00C2A8]">{memberSince}</dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Card 3: Support */}
            <section className="qs-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#00C2A8]/12 text-[#00C2A8]">
                  <HeadphonesIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0A1931] dark:text-white">
                    Direct Startup Support
                  </h2>
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#00C2A8]">
                    <Clock className="h-3.5 w-3.5" />
                    {BRAND_INFO.responseTime}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#555555] dark:text-slate-300">
                Have a question about pricing, timelines, or a new feature? Reach
                our team in Quetta directly — no automated queues.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-4 py-2.5 text-left text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:bg-[#112545] dark:text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Mail className="h-4 w-4 shrink-0 text-[#00C2A8]" />
                    <span className="truncate">{BRAND_INFO.email}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[#00C2A8]">
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </span>
                </button>

                <a
                  href={BRAND_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="qs-btn-teal flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp ({BRAND_INFO.phoneDisplay})</span>
                </a>
              </div>
            </section>
          </div>
        </div>

        {/* Google Sheets Project Tracker Integration Card */}
        <section className="qs-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0A1931] dark:text-white">
                  Google Sheets Project Tracker
                </h2>
                <p className="mt-1 text-sm text-[#555555] dark:text-slate-300">
                  Create a new spreadsheet in your Google Drive or open an existing
                  Google Sheet to sync and preview your QuettaSoft project requests.
                </p>
              </div>
            </div>

            {googleSheetsToken && (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Google Sheets Connected
              </span>
            )}
          </div>

          {sheetError && (
            <div
              role="alert"
              className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{sheetError}</span>
              </div>
              <button
                type="button"
                onClick={() => void handleConnectGoogleSheets()}
                className="shrink-0 text-xs font-semibold underline cursor-pointer"
              >
                Reconnect
              </button>
            </div>
          )}

          {!googleSheetsToken ? (
            <div className="mt-6 rounded-2xl border border-[#E5E9F0] bg-[#F4F6F8] p-6 dark:border-[#1E3354] dark:bg-[#112545]">
              <p className="text-sm leading-relaxed text-[#555555] dark:text-slate-300">
                To keep your spreadsheets private, your Google Sheets access token
                stays in memory only for your current browser session. Click below to
                authorize Google Sheets access.
              </p>
              <div className="mt-4 max-w-xs">
                <button
                  type="button"
                  disabled={connectingSheets}
                  onClick={() => void handleConnectGoogleSheets()}
                  className="gsi-material-button disabled:opacity-60"
                >
                  <span className="gsi-material-button-content-wrapper">
                    {connectingSheets ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#00C2A8]" />
                    ) : (
                      <GoogleGIcon />
                    )}
                    <span>
                      {connectingSheets
                        ? 'Authorizing Google Sheets...'
                        : 'Connect Google Sheets'}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              <div className="grid gap-4 lg:grid-cols-12">
                {/* Create New Google Sheet */}
                <div className="rounded-2xl border border-[#E5E9F0] bg-[#F4F6F8] p-5 lg:col-span-4 dark:border-[#1E3354] dark:bg-[#112545]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                    Option 1
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#0A1931] dark:text-white">
                    New Tracker Spreadsheet
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#555555] dark:text-slate-300">
                    Automatically creates a formatted &ldquo;QuettaSoft Project
                    Requests Tracker&rdquo; in your Google Drive.
                  </p>
                  <button
                    type="button"
                    disabled={sheetBusy}
                    onClick={() =>
                      setPendingConfirm({
                        type: 'create',
                        title: 'QuettaSoft Project Requests Tracker',
                      })
                    }
                    className="qs-btn-teal mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create New Google Sheet</span>
                  </button>
                </div>

                {/* Open Existing Google Sheet */}
                <form
                  onSubmit={handleLoadExistingSheet}
                  className="rounded-2xl border border-[#E5E9F0] bg-[#F4F6F8] p-5 lg:col-span-8 dark:border-[#1E3354] dark:bg-[#112545]"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#00C2A8]">
                    Option 2
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#0A1931] dark:text-white">
                    Open &amp; Preview Existing Google Sheet
                  </h3>
                  <p className="mt-1.5 text-xs text-[#555555] dark:text-slate-300">
                    Paste a Google Sheets URL or Spreadsheet ID to preview its rows and
                    optionally sync your project requests.
                  </p>

                  <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                    <input
                      type="text"
                      value={sheetUrlInput}
                      onChange={(e) => setSheetUrlInput(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="h-11 flex-1 rounded-xl border border-[#E5E9F0] bg-white px-3.5 text-sm text-[#0A1931] focus:border-[#00C2A8] focus:outline-none dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={sheetBusy || !sheetUrlInput.trim()}
                      className="qs-btn-navy inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      {sheetBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      <span>Load Sheet</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Active Sheet Info & Preview Table */}
              {activeSheet && (
                <div className="rounded-2xl border border-[#E5E9F0] bg-white p-5 dark:border-[#1E3354] dark:bg-[#0B192E]">
                  <div className="flex flex-col gap-3 border-b border-[#E5E9F0] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E3354]">
                    <div>
                      <p className="text-xs font-semibold text-[#00C2A8]">
                        Active Spreadsheet · Tab: {selectedTabTitle || 'Default'}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0A1931] dark:text-white">
                        {activeSheet.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeSheet.sheetTitles.length > 1 && (
                        <select
                          aria-label="Select worksheet tab"
                          value={selectedTabTitle}
                          onChange={(e) => {
                            const nextTab = e.target.value;
                            setSelectedTabTitle(nextTab);
                            if (googleSheetsToken) {
                              void readSheetRows(
                                googleSheetsToken,
                                activeSheet.spreadsheetId,
                                nextTab
                              )
                                .then(setSheetPreview)
                                .catch((err) =>
                                  setSheetError(
                                    err instanceof Error
                                      ? err.message
                                      : 'Could not read tab.'
                                  )
                                );
                            }
                          }}
                          className="h-9 rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs font-semibold text-[#0A1931] dark:border-[#1E3354] dark:bg-[#112545] dark:text-white"
                        >
                          {activeSheet.sheetTitles.map((tab) => (
                            <option key={tab} value={tab}>
                              {tab}
                            </option>
                          ))}
                        </select>
                      )}

                      <a
                        href={activeSheet.spreadsheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5E9F0] px-3.5 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] dark:border-[#1E3354] dark:text-slate-200"
                      >
                        <span>Open in Sheets</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#00C2A8]" />
                      </a>

                      <button
                        type="button"
                        disabled={sheetBusy || !selectedTabTitle}
                        onClick={() =>
                          setPendingConfirm({
                            type: 'sync',
                            sheet: activeSheet,
                            tabTitle: selectedTabTitle,
                          })
                        }
                        className="qs-btn-teal inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        <span>Sync My Projects ({projects.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Sheet Rows Table */}
                  {sheetPreview && sheetPreview.rows.length > 0 ? (
                    <div className="mt-4 overflow-x-auto">
                      <table className="min-w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5E9F0] bg-[#F4F6F8] text-[#0A1931] dark:border-[#1E3354] dark:bg-[#112545] dark:text-slate-200">
                            {sheetPreview.rows[0].map((cell, idx) => (
                              <th
                                key={idx}
                                className="whitespace-nowrap px-3 py-2.5 font-semibold"
                              >
                                {cell || `Column ${idx + 1}`}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E9F0] dark:divide-[#1E3354]">
                          {sheetPreview.rows.slice(1, 15).map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className="text-[#555555] dark:text-slate-300"
                            >
                              {sheetPreview.rows[0].map((_, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="max-w-[220px] truncate px-3 py-2"
                                >
                                  {row[cIdx] ?? ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-[#555555] dark:text-slate-400">
                      This tab is currently empty. Click &ldquo;Sync My Projects&rdquo;
                      above to write your project requests here.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Custom Confirmation Modal for Google Sheets Mutations */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/75 p-4 backdrop-blur-sm"
        >
          <div className="qs-card w-full max-w-md rounded-3xl p-6 shadow-2xl sm:p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#00C2A8]/15 text-[#00C2A8]">
              <FileSpreadsheet className="h-6 w-6" />
            </div>

            <h3
              id="sheet-confirm-title"
              className="mt-4 font-display text-xl font-bold text-[#0A1931] dark:text-white"
            >
              {pendingConfirm.type === 'create'
                ? 'Create Google Sheet Tracker?'
                : 'Sync Project Requests to Google Sheet?'}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-[#555555] dark:text-slate-300">
              {pendingConfirm.type === 'create'
                ? `This will create a new spreadsheet titled "${pendingConfirm.title}" in your Google Drive and write ${projects.length} project request(s).`
                : `This will write your ${projects.length} project request(s) into "${pendingConfirm.sheet.title}" (tab "${pendingConfirm.tabTitle}", range A1:H${Math.max(2, projects.length + 1)}).`}
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="qs-btn-outline min-h-[42px] rounded-xl px-4 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void executeConfirmedSheetAction()}
                className="qs-btn-teal min-h-[42px] rounded-xl px-5 text-xs font-semibold cursor-pointer"
              >
                Confirm &amp; Sync
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
