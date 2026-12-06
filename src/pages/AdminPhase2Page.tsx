import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Database,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Loader2,
  RefreshCw,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminInquiries,
  fetchAllCoursesAdmin,
  fetchAllEnrollmentsAdmin,
  fetchAllPortfolioAdmin,
  fetchAllUpdatesAdmin,
  fetchAllUsersAdmin,
  seedInitialContentToFirestore,
  updateInquiryAdminStatus,
} from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';
import type {
  EnrollmentRecord,
  InquiryRecord,
  InquiryStatus,
} from '../types/content';
import { AdminEnrollmentsTab } from '../components/admin/AdminEnrollmentsTab';
import { AdminCoursesLmsTab } from '../components/admin/AdminCoursesLmsTab';
import { AdminContentTab } from '../components/admin/AdminContentTab';
import { AdminUsersSettingsTab } from '../components/admin/AdminUsersSettingsTab';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'enrolments'
  | 'courses'
  | 'content'
  | 'users';

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  responded: 'Responded',
  closed: 'Closed',
};

const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: 'bg-[#E8F0FE] text-[#174EA6]',
  in_progress: 'bg-[#FEF7E0] text-[#B06000]',
  responded: 'bg-[#E6F4EA] text-[#188038]',
  closed: 'bg-[#F1F3F4] text-[#5F6368]',
};

interface OverviewStats {
  totalStudents: number;
  pendingEnrollments: number;
  publishedCourses: number;
  newInquiries: number;
  publishedPortfolio: number;
  publishedUpdates: number;
}

export function AdminPhase2Page() {
  usePageMeta({
    title: 'Admin Dashboard',
    description: 'Protected QuettaSoft administration workspace.',
    noIndex: true,
  });

  const { authReady, firebaseUser, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [stats, setStats] = useState<OverviewStats>({
    totalStudents: 0,
    pendingEnrollments: 0,
    publishedCourses: 0,
    newInquiries: 0,
    publishedPortfolio: 0,
    publishedUpdates: 0,
  });
  const [allEnrollments, setAllEnrollments] = useState<EnrollmentRecord[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');

  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingInquiry, setSavingInquiry] = useState(false);

  const loadDashboardOverview = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingOverview(true);
    setLoadingInquiries(true);
    setLoadError(null);
    try {
      const [inqRows, enrRows, crsRows, prjRows, updRows, usrRows] =
        await Promise.all([
          fetchAdminInquiries(),
          fetchAllEnrollmentsAdmin(),
          fetchAllCoursesAdmin(),
          fetchAllPortfolioAdmin(),
          fetchAllUpdatesAdmin(),
          fetchAllUsersAdmin(),
        ]);

      setInquiries(inqRows);
      setAllEnrollments(enrRows);
      setStats({
        totalStudents: usrRows.filter((u) => u.role === 'student').length,
        pendingEnrollments: enrRows.filter((e) => e.status === 'pending').length,
        publishedCourses: crsRows.filter((c) => c.published).length,
        newInquiries: inqRows.filter((i) => i.status === 'new').length,
        publishedPortfolio: prjRows.filter((p) => p.published).length,
        publishedUpdates: updRows.filter((u) => u.published).length,
      });
    } catch (err) {
      setLoadError(
        getReadableErrorMessage(
          err,
          'Unable to load overview statistics from Firestore.'
        )
      );
    } finally {
      setLoadingOverview(false);
      setLoadingInquiries(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadDashboardOverview();
    }
  }, [authReady, isAdmin, loadDashboardOverview]);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMessage(null);
    setSeedError(null);
    try {
      const count = await seedInitialContentToFirestore();
      setSeedMessage(
        `Synced ${count} initial documents (services, courses, portfolio concepts, updates, and site settings) into Cloud Firestore.`
      );
      await loadDashboardOverview();
    } catch (err) {
      setSeedError(getReadableErrorMessage(err, 'Failed to seed initial content.'));
    } finally {
      setSeeding(false);
    }
  };

  const startEdit = (item: InquiryRecord) => {
    setEditingId(item.id);
    setDraftStatus(item.status);
    setDraftNotes(item.adminNotes || '');
  };

  const handleUpdateInquiry = async (inquiryId: string) => {
    setSavingInquiry(true);
    setLoadError(null);
    try {
      await updateInquiryAdminStatus(inquiryId, draftStatus, draftNotes);
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === inquiryId
            ? { ...item, status: draftStatus, adminNotes: draftNotes }
            : item
        )
      );
      setEditingId(null);
    } catch (err) {
      setLoadError(
        getReadableErrorMessage(err, 'Could not update enquiry status.')
      );
    } finally {
      setSavingInquiry(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-[#F8FAFD] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center gap-3 text-sm text-[#5F6368]">
            <Loader2 className="h-5 w-5 animate-spin text-[#4285F4]" />
            <span>Verifying administrator session...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !isAdmin) {
    return (
      <div className="bg-[#F8FAFD] py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="g-card rounded-2xl p-8">
            <ShieldAlert className="h-8 w-8 text-[#D93025]" />
            <h1 className="mt-4 text-2xl font-bold text-[#202124]">
              Administrator Access Required
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
              {firebaseUser
                ? `Your account (${firebaseUser.email}) has a standard student role and cannot access QuettaSoft administrative records.`
                : 'Please sign in with an authorized QuettaSoft administrator account.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!firebaseUser ? (
                <Link
                  to="/login"
                  className="g-btn-primary inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  Sign In
                </Link>
              ) : (
                <Link
                  to="/student"
                  className="g-btn-primary inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  Go to Student Portal
                </Link>
              )}
              <Link
                to="/"
                className="g-btn-secondary inline-flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-sm font-medium"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredInquiries =
    statusFilter === 'all'
      ? inquiries
      : inquiries.filter((i) => i.status === statusFilter);

  const recentEnrollments = allEnrollments.slice(0, 5);

  // Real data-driven distributions for overview charts
  const inquiryCounts = {
    new: inquiries.filter((i) => i.status === 'new').length,
    in_progress: inquiries.filter((i) => i.status === 'in_progress').length,
    responded: inquiries.filter((i) => i.status === 'responded').length,
    closed: inquiries.filter((i) => i.status === 'closed').length,
  };
  const enrollmentCounts = {
    pending: allEnrollments.filter((e) => e.status === 'pending').length,
    approved: allEnrollments.filter((e) => e.status === 'approved').length,
    completed: allEnrollments.filter((e) => e.status === 'completed').length,
    rejected: allEnrollments.filter((e) => e.status === 'rejected').length,
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Inbox }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'enquiries', label: 'Enquiries', icon: Inbox },
    { id: 'enrolments', label: 'Enrolments', icon: GraduationCap },
    { id: 'courses', label: 'Courses & LMS', icon: BookOpen },
    { id: 'content', label: 'Services, Portfolio & Updates', icon: FolderKanban },
    { id: 'users', label: 'Users & Settings', icon: Settings },
  ];

  return (
    <div className="bg-[#F8FAFD] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Clean Left Sidebar */}
          <aside className="lg:col-span-3">
            <div className="g-card rounded-2xl p-5 lg:sticky lg:top-24">
              <div className="border-b border-[#DADCE0] pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4285F4]">
                  Admin Console
                </p>
                <h1 className="mt-1 text-base font-bold text-[#202124]">
                  QuettaSoft Operations
                </h1>
                <p className="mt-0.5 truncate text-xs text-[#5F6368]">
                  {firebaseUser.email}
                </p>
              </div>

              <nav aria-label="Admin sections" className="mt-4 space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#E8F0FE] text-[#174EA6]'
                          : 'text-[#5F6368] hover:bg-[#F8FAFD] hover:text-[#202124]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#4285F4]' : 'text-[#5F6368]'
                        }`}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-5 space-y-2 border-t border-[#DADCE0] pt-4">
                <button
                  type="button"
                  disabled={loadingOverview}
                  onClick={() => void loadDashboardOverview()}
                  className="g-btn-secondary flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 text-[#4285F4] ${
                      loadingOverview ? 'animate-spin' : ''
                    }`}
                  />
                  <span>Refresh Metrics</span>
                </button>
                <Link
                  to="/student"
                  className="g-btn-secondary flex min-h-[38px] w-full items-center justify-center rounded-xl px-3 py-1.5 text-xs font-medium text-[#5F6368]"
                >
                  Student View
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Admin Workspace Area */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Real Firestore KPI Counts */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Registered Students
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#202124]">
                      {stats.totalStudents}
                    </p>
                  </div>
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Pending Enrolments
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#B06000]">
                      {stats.pendingEnrollments}
                    </p>
                  </div>
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      New Enquiries
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#4285F4]">
                      {stats.newInquiries}
                    </p>
                  </div>
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Published Courses
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#188038]">
                      {stats.publishedCourses}
                    </p>
                  </div>
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Published Portfolio Items
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#202124]">
                      {stats.publishedPortfolio}
                    </p>
                  </div>
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Published Updates
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#202124]">
                      {stats.publishedUpdates}
                    </p>
                  </div>
                </div>

                {/* Live Data Distribution Charts */}
                <div className="grid gap-6 md:grid-cols-2">
                  <section className="g-card rounded-2xl p-6">
                    <h2 className="text-sm font-semibold text-[#202124]">
                      Enquiry Pipeline Distribution
                    </h2>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      Live breakdown of {inquiries.length} recorded enquiries
                    </p>

                    <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
                      {inquiries.length > 0 && (
                        <>
                          <div
                            style={{
                              width: `${(inquiryCounts.new / inquiries.length) * 100}%`,
                            }}
                            className="bg-[#4285F4]"
                          />
                          <div
                            style={{
                              width: `${(inquiryCounts.in_progress / inquiries.length) * 100}%`,
                            }}
                            className="bg-[#F9AB00]"
                          />
                          <div
                            style={{
                              width: `${(inquiryCounts.responded / inquiries.length) * 100}%`,
                            }}
                            className="bg-[#188038]"
                          />
                          <div
                            style={{
                              width: `${(inquiryCounts.closed / inquiries.length) * 100}%`,
                            }}
                            className="bg-[#5F6368]"
                          />
                        </>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#4285F4]" />
                          New
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {inquiryCounts.new}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#F9AB00]" />
                          In Progress
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {inquiryCounts.in_progress}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#188038]" />
                          Responded
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {inquiryCounts.responded}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#5F6368]" />
                          Closed
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {inquiryCounts.closed}
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="g-card rounded-2xl p-6">
                    <h2 className="text-sm font-semibold text-[#202124]">
                      Enrolment Status Breakdown
                    </h2>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      Live distribution across {allEnrollments.length} student
                      enrolments
                    </p>

                    <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
                      {allEnrollments.length > 0 && (
                        <>
                          <div
                            style={{
                              width: `${(enrollmentCounts.pending / allEnrollments.length) * 100}%`,
                            }}
                            className="bg-[#F9AB00]"
                          />
                          <div
                            style={{
                              width: `${(enrollmentCounts.approved / allEnrollments.length) * 100}%`,
                            }}
                            className="bg-[#4285F4]"
                          />
                          <div
                            style={{
                              width: `${(enrollmentCounts.completed / allEnrollments.length) * 100}%`,
                            }}
                            className="bg-[#188038]"
                          />
                          <div
                            style={{
                              width: `${(enrollmentCounts.rejected / allEnrollments.length) * 100}%`,
                            }}
                            className="bg-[#D93025]"
                          />
                        </>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#F9AB00]" />
                          Pending
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {enrollmentCounts.pending}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#4285F4]" />
                          Approved
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {enrollmentCounts.approved}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#188038]" />
                          Completed
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {enrollmentCounts.completed}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-[#F8FAFD] px-3 py-2">
                        <span className="flex items-center gap-2 text-[#5F6368]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#D93025]" />
                          Rejected
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#202124]">
                          {enrollmentCounts.rejected}
                        </span>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Sync Public Content Card */}
                <section className="g-card rounded-2xl p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4 text-[#4285F4]" />
                        <h2 className="text-base font-semibold text-[#202124]">
                          Sync Initial Public Content to Firestore
                        </h2>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5F6368]">
                        Write the baseline 4 services, 5 courses, 4 concept
                        portfolio entries, 3 sample updates, and public site
                        settings into Cloud Firestore so public pages read
                        directly from the database.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeed()}
                      className="g-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60 shrink-0"
                    >
                      {seeding && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>
                        {seeding ? 'Syncing...' : 'Sync Initial Content'}
                      </span>
                    </button>
                  </div>

                  {seedMessage && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#188038]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{seedMessage}</span>
                    </div>
                  )}
                  {seedError && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#D93025]">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{seedError}</span>
                    </div>
                  )}
                </section>

                {/* Recent Activity Split */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <section className="g-card rounded-2xl p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-[#202124]">
                        Recent Enrolment Activity
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('enrolments')}
                        className="text-xs font-semibold text-[#4285F4] hover:underline"
                      >
                        Manage All
                      </button>
                    </div>

                    {recentEnrollments.length === 0 ? (
                      <p className="mt-4 text-xs text-[#5F6368]">
                        No course enrolment requests recorded yet.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {recentEnrollments.map((enr) => (
                          <li
                            key={enr.id}
                            className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-3.5 text-xs"
                          >
                            <p className="font-semibold text-[#202124]">
                              {enr.studentName} ·{' '}
                              <span className="capitalize text-[#4285F4]">
                                {enr.status}
                              </span>
                            </p>
                            <p className="mt-1 text-[#5F6368]">
                              {enr.courseTitle}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="g-card rounded-2xl p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-[#202124]">
                        Recent Enquiries
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('enquiries')}
                        className="text-xs font-semibold text-[#4285F4] hover:underline"
                      >
                        Open Inbox
                      </button>
                    </div>

                    {inquiries.length === 0 ? (
                      <p className="mt-4 text-xs text-[#5F6368]">
                        No public enquiries submitted yet.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {inquiries.slice(0, 5).map((inq) => (
                          <li
                            key={inq.id}
                            className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-3.5 text-xs"
                          >
                            <p className="font-semibold text-[#202124]">
                              {inq.name} ·{' '}
                              <span className="text-[#174EA6]">
                                {STATUS_LABELS[inq.status]}
                              </span>
                            </p>
                            <p className="mt-1 text-[#5F6368]">
                              {inq.inquiryType}
                              {inq.interest ? ` · ${inq.interest}` : ''}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </div>
            )}

            {activeTab === 'enquiries' && (
              <section className="g-card rounded-2xl p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <Inbox className="h-5 w-5 text-[#4285F4]" />
                    <h2 className="text-lg font-semibold text-[#202124]">
                      Submitted Enquiries ({inquiries.length})
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      ['all', 'new', 'in_progress', 'responded', 'closed'] as const
                    ).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          statusFilter === status
                            ? 'bg-[#4285F4] text-white font-semibold'
                            : 'border border-[#DADCE0] bg-white text-[#5F6368] hover:text-[#202124]'
                        }`}
                      >
                        {status === 'all' ? 'All' : STATUS_LABELS[status]}
                      </button>
                    ))}
                  </div>
                </div>

                {loadError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{loadError}</span>
                  </div>
                )}

                <div className="mt-5 space-y-4">
                  {loadingInquiries ? (
                    <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
                      Loading enquiries...
                    </div>
                  ) : filteredInquiries.length === 0 ? (
                    <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-10 text-center">
                      <p className="text-base font-medium text-[#202124]">
                        No enquiries in this view
                      </p>
                      <p className="mt-1.5 text-xs text-[#5F6368]">
                        Submissions from the Homepage or Contact page will appear
                        here automatically.
                      </p>
                    </div>
                  ) : (
                    filteredInquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`rounded-md px-2 py-0.5 font-semibold ${STATUS_STYLE[inq.status]}`}
                              >
                                {STATUS_LABELS[inq.status]}
                              </span>
                              <span className="text-[#DADCE0]" aria-hidden="true">
                                ·
                              </span>
                              <span className="font-medium text-[#202124]">
                                {inq.inquiryType}
                              </span>
                              {inq.interest && (
                                <>
                                  <span className="text-[#DADCE0]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="text-[#5F6368]">
                                    {inq.interest}
                                  </span>
                                </>
                              )}
                            </div>
                            <h3 className="mt-2 text-base font-semibold text-[#202124]">
                              {inq.name}{' '}
                              <span className="text-sm font-normal text-[#5F6368]">
                                ({inq.email})
                              </span>
                            </h3>
                            {(inq.phone || inq.organization) && (
                              <p className="mt-1 text-xs text-[#5F6368]">
                                {[inq.phone, inq.organization]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </p>
                            )}
                          </div>

                          {editingId !== inq.id && (
                            <button
                              type="button"
                              onClick={() => startEdit(inq)}
                              className="g-btn-secondary inline-flex min-h-[36px] items-center rounded-lg px-3.5 py-1.5 text-xs font-semibold shrink-0"
                            >
                              Update Status &amp; Notes
                            </button>
                          )}
                        </div>

                        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#202124]">
                          {inq.message}
                        </p>

                        {inq.adminNotes && editingId !== inq.id && (
                          <p className="mt-3 rounded-lg border border-[#DADCE0] bg-white px-3.5 py-2.5 text-xs text-[#5F6368]">
                            <span className="font-semibold text-[#202124]">
                              Admin note:
                            </span>{' '}
                            {inq.adminNotes}
                          </p>
                        )}

                        {editingId === inq.id && (
                          <div className="mt-5 space-y-3 rounded-xl border border-[#DADCE0] bg-white p-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div>
                                <label className="block text-xs font-medium text-[#202124]">
                                  Status
                                </label>
                                <select
                                  value={draftStatus}
                                  onChange={(e) =>
                                    setDraftStatus(e.target.value as InquiryStatus)
                                  }
                                  className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                                >
                                  <option value="new">New</option>
                                  <option value="in_progress">In Progress</option>
                                  <option value="responded">Responded</option>
                                  <option value="closed">Closed</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#202124]">
                                Internal Notes
                              </label>
                              <textarea
                                rows={2}
                                maxLength={2000}
                                value={draftNotes}
                                onChange={(e) => setDraftNotes(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] p-2.5 text-xs text-[#202124]"
                                placeholder="Internal follow-up note..."
                              />
                            </div>

                            <div className="flex flex-wrap gap-2.5">
                              <button
                                type="button"
                                disabled={savingInquiry}
                                onClick={() => void handleUpdateInquiry(inq.id)}
                                className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
                              >
                                {savingInquiry && (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                )}
                                <span>Save Changes</span>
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
                      </article>
                    ))
                  )}
                </div>
              </section>
            )}

            {activeTab === 'enrolments' && <AdminEnrollmentsTab />}
            {activeTab === 'courses' && <AdminCoursesLmsTab />}
            {activeTab === 'content' && <AdminContentTab />}
            {activeTab === 'users' && <AdminUsersSettingsTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
