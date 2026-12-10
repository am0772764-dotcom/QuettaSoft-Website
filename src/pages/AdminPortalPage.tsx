import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  BadgeDollarSign,
  BookOpen,
  CheckCircle2,
  Database,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import {
  fetchAdminInquiries,
  fetchAllCoursesAdmin,
  fetchAllEnrollmentsAdmin,
  fetchAllFaqsAdmin,
  fetchAllPortfolioAdmin,
  fetchAllPricingPlansAdmin,
  fetchAllServicesAdmin,
  fetchAllTestimonialsAdmin,
  seedInitialContentToFirestore,
} from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';
import type { EnrollmentRecord, InquiryRecord } from '../types/content';
import { AdminQuotesTab } from '../components/admin/AdminQuotesTab';
import { AdminAgencyCatalogTab } from '../components/admin/AdminAgencyCatalogTab';
import { AdminPricingFaqTab } from '../components/admin/AdminPricingFaqTab';
import { AdminAgencySettingsTab } from '../components/admin/AdminAgencySettingsTab';
import { AdminEnrollmentsTab } from '../components/admin/AdminEnrollmentsTab';
import { AdminCoursesLmsTab } from '../components/admin/AdminCoursesLmsTab';

type AdminTab =
  | 'overview'
  | 'quotes'
  | 'catalog'
  | 'pricing'
  | 'academy'
  | 'settings';

interface PortalStats {
  newQuotes: number;
  totalQuotes: number;
  servicesCount: number;
  portfolioCount: number;
  pricingCount: number;
  testimonialsCount: number;
  faqsCount: number;
  pendingEnrollments: number;
  coursesCount: number;
}

export function AdminPortalPage() {
  usePageMeta({
    title: 'Admin Portal | QuettaSoft',
    description: 'Standalone Firebase-connected QuettaSoft administration console.',
    noIndex: true,
  });

  const { authReady, firebaseUser, isAdmin, authError, signInWithGoogle, signOut } =
    useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [stats, setStats] = useState<PortalStats>({
    newQuotes: 0,
    totalQuotes: 0,
    servicesCount: 0,
    portfolioCount: 0,
    pricingCount: 0,
    testimonialsCount: 0,
    faqsCount: 0,
    pendingEnrollments: 0,
    coursesCount: 0,
  });

  const [loadingOverview, setLoadingOverview] = useState(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingOverview(true);
    setOverviewError(null);
    try {
      const [
        inqRows,
        srvRows,
        prjRows,
        planRows,
        testRows,
        faqRows,
        enrRows,
        crsRows,
      ] = await Promise.all([
        fetchAdminInquiries(),
        fetchAllServicesAdmin(),
        fetchAllPortfolioAdmin(),
        fetchAllPricingPlansAdmin(),
        fetchAllTestimonialsAdmin(),
        fetchAllFaqsAdmin(),
        fetchAllEnrollmentsAdmin(),
        fetchAllCoursesAdmin(),
      ]);

      setInquiries(inqRows);
      setEnrollments(enrRows);
      setStats({
        newQuotes: inqRows.filter((i) => i.status === 'new').length,
        totalQuotes: inqRows.length,
        servicesCount: srvRows.filter((s) => s.published).length,
        portfolioCount: prjRows.filter((p) => p.published).length,
        pricingCount: planRows.filter((p) => p.published).length,
        testimonialsCount: testRows.filter((t) => t.published).length,
        faqsCount: faqRows.filter((f) => f.published).length,
        pendingEnrollments: enrRows.filter((e) => e.status === 'pending').length,
        coursesCount: crsRows.filter((c) => c.published).length,
      });
    } catch (err) {
      setOverviewError(
        getReadableErrorMessage(
          err,
          'Unable to load admin records from Cloud Firestore.'
        )
      );
    } finally {
      setLoadingOverview(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadOverview();
    }
  }, [authReady, isAdmin, loadOverview]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      // Handled via authError in context
    } finally {
      setSigningIn(false);
    }
  };

  const handleSeedAll = async () => {
    setSeeding(true);
    setSeedMessage(null);
    setSeedError(null);
    try {
      const count = await seedInitialContentToFirestore();
      setSeedMessage(
        `Synced ${count} agency documents (services, portfolio, pricing plans, testimonials, FAQs, courses, updates, and hero settings) to Cloud Firestore.`
      );
      await loadOverview();
    } catch (err) {
      setSeedError(
        getReadableErrorMessage(err, 'Failed to sync agency content to Firestore.')
      );
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A1931] p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-6 py-4 text-sm font-medium text-white backdrop-blur-md">
          <Loader2 className="h-5 w-5 animate-spin text-[#00C2A8]" />
          <span>Connecting to QuettaSoft Admin Console...</span>
        </div>
      </div>
    );
  }

  /* Standalone Admin Login / Access Guard */
  if (!firebaseUser || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A1931] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl sm:p-10">
          <div className="flex justify-center">
            <BrandLogo size="lg" variant="light" showTagline={true} />
          </div>

          <div className="mt-7 border-t border-[#E5E9F0] pt-6 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00C2A8]/12 text-[#00C2A8]">
              {firebaseUser && !isAdmin ? (
                <ShieldAlert className="h-6 w-6 text-red-600" />
              ) : (
                <ShieldCheck className="h-6 w-6" />
              )}
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold text-[#0A1931]">
              {firebaseUser && !isAdmin
                ? 'Administrator Access Required'
                : 'QuettaSoft Admin Portal'}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-[#555555]">
              {firebaseUser && !isAdmin
                ? `Signed in as ${firebaseUser.email}, which does not have administrator permissions.`
                : 'Sign in with your authorized Google administrator account to manage website content, pricing, portfolio, and client quotes in Firebase.'}
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div className="mt-6 space-y-3">
            {!firebaseUser ? (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleLogin()}
                className="qs-btn-teal flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Sign In with Google</span>
              </button>
            ) : (
              <>
                <div className="rounded-xl bg-[#F4F6F8] p-3 text-center text-xs text-[#555555]">
                  Account UID:{' '}
                  <span className="font-mono font-semibold text-[#0A1931]">
                    {firebaseUser.uid}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="qs-btn-navy flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out &amp; Switch Account</span>
                </button>
              </>
            )}

            <Link
              to="/"
              className="qs-btn-outline flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <span>Return to Public Website</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'quotes',
      label: 'Quotes & Enquiries',
      icon: Inbox,
      badge: stats.newQuotes > 0 ? stats.newQuotes : undefined,
    },
    { id: 'catalog', label: 'Services & Portfolio', icon: FolderKanban },
    { id: 'pricing', label: 'Pricing, Reviews & FAQs', icon: BadgeDollarSign },
    {
      id: 'academy',
      label: 'Courses & Enrolments',
      icon: GraduationCap,
      badge: stats.pendingEnrollments > 0 ? stats.pendingEnrollments : undefined,
    },
    { id: 'settings', label: 'Site Settings & Admins', icon: Settings },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab)!;

  return (
    <div className="flex min-h-screen bg-[#F4F6F8] text-[#555555]">
      {/* Desktop Deep Navy Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between bg-[#0A1931] text-white lg:flex">
        <div>
          <div className="border-b border-white/10 px-6 py-6">
            <BrandLogo size="sm" variant="dark" />
            <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-[#00C2A8]">
              Standalone Admin Portal
            </p>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1.5 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[46px] w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#00C2A8] text-white font-semibold shadow-md shadow-[#00C2A8]/20'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                        active
                          ? 'bg-white text-[#0A1931]'
                          : 'bg-[#00C2A8]/20 text-[#00C2A8]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-5 space-y-3">
          <div className="rounded-xl bg-white/5 px-3.5 py-2.5">
            <p className="text-[11px] text-slate-400">Signed in administrator</p>
            <p className="truncate text-xs font-semibold text-white">
              {firebaseUser.email}
            </p>
          </div>

          <Link
            to="/"
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white hover:border-[#00C2A8] hover:text-[#00C2A8] transition-colors"
          >
            <span>View Live Website</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => void signOut()}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[#E5E9F0] bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E9F0] text-[#0A1931] lg:hidden cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-[#0A1931] sm:text-xl">
                {activeNav.label}
              </h1>
              <p className="hidden text-xs text-[#555555] sm:block">
                Connected live to Cloud Firestore · QuettaSoft
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={loadingOverview}
              onClick={() => void loadOverview()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E9F0] bg-white px-3.5 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#00C2A8] ${
                  loadingOverview ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <Link
              to="/"
              className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
            >
              <span>Live Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="border-b border-[#E5E9F0] bg-[#0A1931] p-4 text-white lg:hidden">
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-4 text-sm font-medium ${
                      active ? 'bg-[#00C2A8] text-white' : 'text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => void signOut()}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-4 text-sm font-medium text-red-300"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Workspace */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8 space-y-6">
          {overviewError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{overviewError}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Sync All Agency Content Banner */}
              <section className="rounded-2xl bg-[#0A1931] p-6 text-white shadow-lg sm:p-7">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                      <Database className="h-4 w-4" />
                      <span>Cloud Firestore Sync</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-white">
                      Sync All QuettaSoft Agency Content to Firebase
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      Initialize or reset the 6 agency services, 6 portfolio
                      case studies, 3 pricing tiers, client testimonials, 5
                      FAQs, courses, and hero settings directly inside Firestore.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedAll()}
                    className="qs-btn-teal inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {seeding && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {seeding ? 'Syncing to Firebase...' : 'Sync All Agency Content'}
                    </span>
                  </button>
                </div>

                {seedMessage && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs text-[#00C2A8]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{seedMessage}</span>
                  </div>
                )}
                {seedError && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-500/20 px-4 py-2.5 text-xs text-red-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{seedError}</span>
                  </div>
                )}
              </section>

              {/* KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('quotes')}
                  className="qs-card qs-card-hover rounded-2xl p-5 text-left cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#555555]">
                    New Quote Requests
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#00C2A8]">
                    {stats.newQuotes}
                  </p>
                  <p className="mt-1 text-xs text-[#555555]">
                    {stats.totalQuotes} total enquiries
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="qs-card qs-card-hover rounded-2xl p-5 text-left cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#555555]">
                    Services &amp; Portfolio
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0A1931]">
                    {stats.servicesCount + stats.portfolioCount}
                  </p>
                  <p className="mt-1 text-xs text-[#555555]">
                    {stats.servicesCount} services · {stats.portfolioCount} projects
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('pricing')}
                  className="qs-card qs-card-hover rounded-2xl p-5 text-left cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#555555]">
                    Pricing, Reviews &amp; FAQs
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0A1931]">
                    {stats.pricingCount + stats.testimonialsCount + stats.faqsCount}
                  </p>
                  <p className="mt-1 text-xs text-[#555555]">
                    {stats.pricingCount} plans · {stats.testimonialsCount} reviews ·{' '}
                    {stats.faqsCount} FAQs
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('academy')}
                  className="qs-card qs-card-hover rounded-2xl p-5 text-left cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#555555]">
                    Course Enrolments
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0A1931]">
                    {stats.pendingEnrollments}
                  </p>
                  <p className="mt-1 text-xs text-[#555555]">
                    Pending requests · {stats.coursesCount} courses
                  </p>
                </button>
              </div>

              {/* Recent Quotes & Enrolments */}
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="qs-card rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#0A1931]">
                      Latest Project Quotes
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('quotes')}
                      className="text-xs font-semibold text-[#00C2A8] hover:underline cursor-pointer"
                    >
                      Open Inbox
                    </button>
                  </div>

                  {inquiries.length === 0 ? (
                    <p className="mt-4 text-xs text-[#555555]">
                      No quote requests submitted yet.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {inquiries.slice(0, 5).map((inq) => (
                        <li
                          key={inq.id}
                          className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-[#0A1931]">
                              {inq.name}
                            </p>
                            <span className="font-semibold capitalize text-[#00C2A8]">
                              {inq.status.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="mt-1 text-[#555555]">
                            {inq.interest || inq.inquiryType} · {inq.email}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="qs-card rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#0A1931]">
                      Recent Course Enrolments
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('academy')}
                      className="text-xs font-semibold text-[#00C2A8] hover:underline cursor-pointer"
                    >
                      Manage Academy
                    </button>
                  </div>

                  {enrollments.length === 0 ? (
                    <p className="mt-4 text-xs text-[#555555]">
                      No student enrolment requests recorded yet.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {enrollments.slice(0, 5).map((enr) => (
                        <li
                          key={enr.id}
                          className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-[#0A1931]">
                              {enr.studentName}
                            </p>
                            <span className="font-semibold capitalize text-[#00C2A8]">
                              {enr.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[#555555]">{enr.courseTitle}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'quotes' && (
            <AdminQuotesTab
              inquiries={inquiries}
              loading={loadingOverview}
              onRefresh={loadOverview}
              onInquiriesChange={setInquiries}
            />
          )}

          {activeTab === 'catalog' && <AdminAgencyCatalogTab />}

          {activeTab === 'pricing' && <AdminPricingFaqTab />}

          {activeTab === 'academy' && (
            <div className="space-y-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
                <BookOpen className="h-4 w-4" />
                <span>Courses &amp; Student Enrolment Management</span>
              </div>
              <AdminEnrollmentsTab />
              <AdminCoursesLmsTab />
            </div>
          )}

          {activeTab === 'settings' && <AdminAgencySettingsTab />}
        </main>
      </div>
    </div>
  );
}
