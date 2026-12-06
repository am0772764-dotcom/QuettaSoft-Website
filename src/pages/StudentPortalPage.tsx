import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import {
  usePublicSiteSettings,
  usePublicUpdates,
} from '../hooks/usePublicContent';
import {
  cancelPendingEnrollment,
  fetchProtectedCourseLessons,
  fetchPublishedCourseModules,
  fetchStudentCourseProgress,
  fetchStudentEnrollments,
  setLessonCompletionProgress,
} from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';
import type {
  CourseLesson,
  CourseModule,
  EnrollmentRecord,
  EnrollmentStatus,
  LessonProgressRecord,
  PaymentStatus,
} from '../types/content';

const ENROLLMENT_STATUS_LABEL: Record<EnrollmentStatus, string> = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Not Approved',
  completed: 'Completed',
};

const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  not_required: 'Fee Pending Setup',
  pending: 'Payment Pending',
  verified: 'Payment Verified',
  waived: 'Fee Waived',
};

function CourseProgressRing({ percent }: { percent: number }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#E8F0FE"
          strokeWidth="6"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={percent === 100 ? '#188038' : '#4285F4'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute font-mono text-xs font-bold tabular-nums text-[#202124]">
        {percent}%
      </span>
    </div>
  );
}

export function StudentPortalPage() {
  usePageMeta({
    title: 'Student Learning Portal',
    description:
      'Access approved QuettaSoft courses, interactive lesson modules, progress tracking, announcements, and student account settings.',
    noIndex: true,
  });

  const { authReady, firebaseUser, profile, isAdmin, signOut, updateOwnProfile } =
    useAuth();
  const { updates } = usePublicUpdates();
  const siteSettings = usePublicSiteSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<
    'learning' | 'announcements' | 'profile'
  >('learning');

  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [lmsError, setLmsError] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(
    searchParams.get('course')
  );

  const [modules, setModules] = useState<CourseModule[]>([]);
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [progressRecords, setProgressRecords] = useState<LessonProgressRecord[]>(
    []
  );
  const [loadingCourseContent, setLoadingCourseContent] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [togglingLessonId, setTogglingLessonId] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setOrganization(profile.organization || '');
    }
  }, [profile]);

  const loadEnrollments = useCallback(async () => {
    if (!firebaseUser) return;
    setLoadingEnrollments(true);
    setLmsError(null);
    try {
      const rows = await fetchStudentEnrollments(firebaseUser.uid);
      setEnrollments(rows);
      const paramCourse = searchParams.get('course');
      if (
        paramCourse &&
        rows.some(
          (r) =>
            r.courseId === paramCourse &&
            (r.status === 'approved' || r.status === 'completed')
        )
      ) {
        setSelectedCourseId(paramCourse);
      } else {
        const firstApproved = rows.find(
          (r) => r.status === 'approved' || r.status === 'completed'
        );
        if (firstApproved && !selectedCourseId) {
          setSelectedCourseId(firstApproved.courseId);
        }
      }
    } catch (err) {
      setLmsError(
        getReadableErrorMessage(
          err,
          'Unable to load your course enrolments right now.'
        )
      );
    } finally {
      setLoadingEnrollments(false);
    }
  }, [firebaseUser, searchParams, selectedCourseId]);

  useEffect(() => {
    if (authReady && firebaseUser) {
      void loadEnrollments();
    }
  }, [authReady, firebaseUser, loadEnrollments]);

  const activeEnrollment = useMemo(
    () => enrollments.find((e) => e.courseId === selectedCourseId) || null,
    [enrollments, selectedCourseId]
  );

  const loadCoursePlayer = useCallback(
    async (courseId: string) => {
      if (!firebaseUser) return;
      setLoadingCourseContent(true);
      setLmsError(null);
      try {
        const [modRows, lessonRows, progRows] = await Promise.all([
          fetchPublishedCourseModules(courseId),
          fetchProtectedCourseLessons(courseId),
          fetchStudentCourseProgress(firebaseUser.uid, courseId),
        ]);
        setModules(modRows);
        setLessons(lessonRows);
        setProgressRecords(progRows);
        if (lessonRows.length > 0) {
          setSelectedLessonId((prev) =>
            lessonRows.some((l) => l.id === prev) ? prev : lessonRows[0].id
          );
        } else {
          setSelectedLessonId(null);
        }
      } catch (err) {
        setLmsError(
          getReadableErrorMessage(
            err,
            'Could not load protected course lessons. Verify your enrolment is approved.'
          )
        );
      } finally {
        setLoadingCourseContent(false);
      }
    },
    [firebaseUser]
  );

  useEffect(() => {
    if (
      activeEnrollment &&
      (activeEnrollment.status === 'approved' ||
        activeEnrollment.status === 'completed')
    ) {
      void loadCoursePlayer(activeEnrollment.courseId);
    } else {
      setModules([]);
      setLessons([]);
      setProgressRecords([]);
      setSelectedLessonId(null);
    }
  }, [activeEnrollment, loadCoursePlayer]);

  const completedMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const r of progressRecords) {
      map.set(r.lessonId, r.completed);
    }
    return map;
  }, [progressRecords]);

  const selectedLesson = useMemo(
    () => lessons.find((l) => l.id === selectedLessonId) || null,
    [lessons, selectedLessonId]
  );

  const completedCount = lessons.filter((l) => completedMap.get(l.id)).length;
  const progressPercent =
    lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setSearchParams({ course: courseId });
  };

  const handleToggleComplete = async (lesson: CourseLesson) => {
    if (!firebaseUser) return;
    const nextCompleted = !Boolean(completedMap.get(lesson.id));
    setTogglingLessonId(lesson.id);
    setLmsError(null);
    try {
      const updated = await setLessonCompletionProgress({
        studentUid: firebaseUser.uid,
        courseId: lesson.courseId,
        moduleId: lesson.moduleId,
        lessonId: lesson.id,
        completed: nextCompleted,
      });
      setProgressRecords((prev) => {
        const exists = prev.some((p) => p.lessonId === lesson.id);
        if (exists) {
          return prev.map((p) => (p.lessonId === lesson.id ? updated : p));
        }
        return [...prev, updated];
      });
    } catch (err) {
      setLmsError(
        getReadableErrorMessage(err, 'Unable to update lesson completion status.')
      );
    } finally {
      setTogglingLessonId(null);
    }
  };

  const handleWithdrawPending = async (courseId: string) => {
    if (!firebaseUser) return;
    setCancelingId(courseId);
    setLmsError(null);
    try {
      await cancelPendingEnrollment(firebaseUser.uid, courseId);
      setEnrollments((prev) => prev.filter((e) => e.courseId !== courseId));
      if (selectedCourseId === courseId) {
        setSelectedCourseId(null);
      }
    } catch (err) {
      setLmsError(
        getReadableErrorMessage(err, 'Could not withdraw pending request.')
      );
    } finally {
      setCancelingId(null);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    if (displayName.trim().length < 2) {
      setSaveError('Display name must be at least 2 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateOwnProfile({ displayName, phone, organization });
      setSaveMessage('Profile saved to Cloud Firestore.');
    } catch (err) {
      setSaveError(
        getReadableErrorMessage(err, 'Unable to update your profile right now.')
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-[#F8FAFD] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center gap-3 text-sm text-[#5F6368]">
            <Loader2 className="h-5 w-5 animate-spin text-[#4285F4]" />
            <span>Loading your account...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="bg-[#F8FAFD] py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="g-card rounded-2xl p-8">
            <h1 className="text-2xl font-bold text-[#202124]">
              Sign In Required
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
              Please sign in with your Google account to access your QuettaSoft
              student learning portal and profile.
            </p>
            <div className="mt-6">
              <Link
                to="/login"
                className="g-btn-primary inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const approvedEnrollments = enrollments.filter(
    (e) => e.status === 'approved' || e.status === 'completed'
  );

  const navItems: Array<{
    id: 'learning' | 'announcements' | 'profile';
    label: string;
    icon: typeof BookOpen;
  }> = [
    { id: 'learning', label: 'My Courses & Lessons', icon: BookOpen },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'profile', label: 'Profile Settings', icon: User },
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
                  Student Portal · {isAdmin ? 'Admin' : 'Student'}
                </p>
                <h1 className="mt-1 truncate text-base font-bold text-[#202124]">
                  {profile?.displayName || firebaseUser.displayName || 'My Account'}
                </h1>
                <p className="mt-0.5 truncate text-xs text-[#5F6368]">
                  {firebaseUser.email}
                </p>
              </div>

              <nav aria-label="Student dashboard sections" className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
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
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-5 space-y-2 border-t border-[#DADCE0] pt-4">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-xl border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-2 text-xs font-semibold text-[#174EA6] hover:bg-[#D2E3FC]/60 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="g-btn-secondary flex min-h-[40px] w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#5F6368]"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main White/Card Workspace Area */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'learning' ? (
              <div className="space-y-6">
                {/* Summary KPI Row + Active Course Ring */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Total Enrolments
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#202124]">
                      {enrollments.length}
                    </p>
                  </div>
                  <div className="g-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#5F6368]">
                      Approved Courses
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#188038]">
                      {approvedEnrollments.length}
                    </p>
                  </div>
                  <div className="g-card flex items-center justify-between gap-3 rounded-2xl p-5">
                    <div>
                      <p className="text-xs font-medium text-[#5F6368]">
                        Active Progress
                      </p>
                      <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#4285F4]">
                        {activeEnrollment ? `${progressPercent}%` : '—'}
                      </p>
                    </div>
                    {activeEnrollment && (
                      <CourseProgressRing percent={progressPercent} />
                    )}
                  </div>
                </div>

                {lmsError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{lmsError}</span>
                  </div>
                )}

                {/* Enrolled Courses List */}
                <section className="g-card rounded-2xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold text-[#202124]">
                      Your Course Enrolments
                    </h2>
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors"
                    >
                      <span>Browse All Courses</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {loadingEnrollments ? (
                    <div className="mt-4 flex items-center gap-2 text-sm text-[#5F6368]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
                      <span>Loading your enrolments...</span>
                    </div>
                  ) : enrollments.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center">
                      <BookOpen className="mx-auto h-8 w-8 text-[#4285F4]" />
                      <h3 className="mt-3 text-base font-semibold text-[#202124]">
                        No course enrolments yet
                      </h3>
                      <p className="mt-1.5 text-sm text-[#5F6368]">
                        Explore our five training tracks and submit an enrolment
                        request directly from any course page.
                      </p>
                      <Link
                        to="/courses"
                        className="g-btn-primary mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold"
                      >
                        <span>Explore Courses</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      {enrollments.map((item) => {
                        const isSelected = selectedCourseId === item.courseId;
                        const canAccessLessons =
                          item.status === 'approved' ||
                          item.status === 'completed';

                        return (
                          <div
                            key={item.id}
                            className={`rounded-xl border p-5 transition-colors ${
                              isSelected
                                ? 'border-[#4285F4] bg-[#E8F0FE]/35'
                                : 'border-[#DADCE0] bg-[#F8FAFD]'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span
                                    className={`inline-flex items-center gap-1 font-semibold ${
                                      item.status === 'approved' ||
                                      item.status === 'completed'
                                        ? 'text-[#188038]'
                                        : item.status === 'rejected'
                                          ? 'text-[#D93025]'
                                          : 'text-[#B06000]'
                                    }`}
                                  >
                                    {item.status === 'approved' ||
                                    item.status === 'completed' ? (
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                    ) : item.status === 'rejected' ? (
                                      <XCircle className="h-3.5 w-3.5" />
                                    ) : (
                                      <Clock className="h-3.5 w-3.5" />
                                    )}
                                    <span>
                                      {ENROLLMENT_STATUS_LABEL[item.status]}
                                    </span>
                                  </span>
                                  <span aria-hidden="true" className="text-[#DADCE0]">
                                    ·
                                  </span>
                                  <span className="text-[#5F6368]">
                                    {PAYMENT_STATUS_LABEL[item.paymentStatus]}
                                  </span>
                                </div>

                                <h3 className="mt-2 text-base font-semibold text-[#202124]">
                                  {item.courseTitle}
                                </h3>
                              </div>

                              <Link
                                to={`/courses/${item.courseSlug}`}
                                className="text-xs font-semibold text-[#4285F4] hover:text-[#174EA6]"
                              >
                                Course Info
                              </Link>
                            </div>

                            {item.adminRemarks && (
                              <p className="mt-3 rounded-lg border border-[#DADCE0] bg-white px-3 py-2 text-xs text-[#5F6368]">
                                <span className="font-semibold text-[#202124]">
                                  Admin Note:
                                </span>{' '}
                                {item.adminRemarks}
                              </p>
                            )}

                            <div className="mt-4 flex flex-wrap items-center gap-2.5">
                              {canAccessLessons ? (
                                <button
                                  type="button"
                                  onClick={() => handleSelectCourse(item.courseId)}
                                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                                    isSelected
                                      ? 'bg-[#188038] text-white'
                                      : 'g-btn-primary'
                                  }`}
                                >
                                  <BookOpen className="h-3.5 w-3.5" />
                                  <span>
                                    {isSelected
                                      ? 'Viewing Lessons Below'
                                      : 'Open Course Lessons'}
                                  </span>
                                </button>
                              ) : item.status === 'pending' ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={cancelingId === item.courseId}
                                    onClick={() =>
                                      void handleWithdrawPending(item.courseId)
                                    }
                                    className="inline-flex min-h-[38px] items-center rounded-lg border border-[#D93025]/30 bg-white px-3.5 py-1.5 text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6] disabled:opacity-60"
                                  >
                                    {cancelingId === item.courseId
                                      ? 'Withdrawing...'
                                      : 'Withdraw Request'}
                                  </button>
                                  <a
                                    href={`${siteSettings.whatsappHref}?text=${encodeURIComponent(
                                      `Assalam-o-Alaikum QuettaSoft, following up on my enrolment request for ${item.courseTitle}.`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-3.5 py-1.5 text-xs font-semibold text-[#188038] hover:bg-[#CEEAD6]"
                                  >
                                    <MessageSquare className="h-3.5 w-3.5" />
                                    <span>Follow Up</span>
                                  </a>
                                </>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Protected Lesson Player */}
                {activeEnrollment &&
                  (activeEnrollment.status === 'approved' ||
                    activeEnrollment.status === 'completed') && (
                    <section className="g-card rounded-2xl p-6">
                      <div className="flex flex-col gap-4 border-b border-[#DADCE0] pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
                            Course Workspace
                          </p>
                          <h2 className="mt-1 text-xl font-bold text-[#202124]">
                            {activeEnrollment.courseTitle}
                          </h2>
                        </div>

                        <div className="min-w-[200px]">
                          <div className="flex items-center justify-between text-xs text-[#5F6368]">
                            <span>Progress</span>
                            <span className="font-mono font-semibold tabular-nums text-[#174EA6]">
                              {completedCount} / {lessons.length} ({progressPercent}
                              %)
                            </span>
                          </div>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E8F0FE]">
                            <div
                              className="h-full rounded-full bg-[#4285F4] transition-all duration-300"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {loadingCourseContent ? (
                        <div className="flex items-center gap-2 py-10 text-sm text-[#5F6368]">
                          <Loader2 className="h-5 w-5 animate-spin text-[#4285F4]" />
                          <span>Loading protected course curriculum...</span>
                        </div>
                      ) : modules.length === 0 && lessons.length === 0 ? (
                        <div className="py-10 text-center">
                          <p className="text-base font-medium text-[#202124]">
                            Curriculum lessons are being prepared
                          </p>
                          <p className="mt-1.5 text-sm text-[#5F6368]">
                            Your seat is approved! Course modules and lessons
                            published by QuettaSoft administrators will appear here
                            automatically.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-6 grid gap-6 lg:grid-cols-12">
                          {/* Module & Lesson List */}
                          <div className="space-y-4 lg:col-span-4">
                            {modules.map((mod) => {
                              const modLessons = lessons.filter(
                                (l) => l.moduleId === mod.id
                              );
                              return (
                                <div
                                  key={mod.id}
                                  className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-4"
                                >
                                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#174EA6]">
                                    {mod.title}
                                  </h3>
                                  {mod.description && (
                                    <p className="mt-1 text-xs text-[#5F6368]">
                                      {mod.description}
                                    </p>
                                  )}

                                  <ul className="mt-3 space-y-1.5">
                                    {modLessons.map((lesson) => {
                                      const isDone = Boolean(
                                        completedMap.get(lesson.id)
                                      );
                                      const isActive =
                                        selectedLesson?.id === lesson.id;
                                      return (
                                        <li key={lesson.id}>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setSelectedLessonId(lesson.id)
                                            }
                                            className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                                              isActive
                                                ? 'bg-[#E8F0FE] border border-[#AECBFA] text-[#174EA6]'
                                                : 'text-[#202124] hover:bg-white'
                                            }`}
                                          >
                                            <CheckCircle2
                                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                                isDone
                                                  ? 'text-[#188038]'
                                                  : 'text-[#DADCE0]'
                                              }`}
                                            />
                                            <span className="flex-1">
                                              <span className="block font-medium">
                                                {lesson.title}
                                              </span>
                                              {lesson.durationLabel && (
                                                <span className="mt-0.5 block text-[11px] text-[#5F6368]">
                                                  {lesson.durationLabel}
                                                </span>
                                              )}
                                            </span>
                                          </button>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              );
                            })}

                            {lessons.filter(
                              (l) => !modules.some((m) => m.id === l.moduleId)
                            ).length > 0 && (
                              <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-4">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#174EA6]">
                                  Lessons
                                </h3>
                                <ul className="mt-3 space-y-1.5">
                                  {lessons
                                    .filter(
                                      (l) =>
                                        !modules.some((m) => m.id === l.moduleId)
                                    )
                                    .map((lesson) => {
                                      const isDone = Boolean(
                                        completedMap.get(lesson.id)
                                      );
                                      const isActive =
                                        selectedLesson?.id === lesson.id;
                                      return (
                                        <li key={lesson.id}>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setSelectedLessonId(lesson.id)
                                            }
                                            className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                                              isActive
                                                ? 'bg-[#E8F0FE] border border-[#AECBFA] text-[#174EA6]'
                                                : 'text-[#202124] hover:bg-white'
                                            }`}
                                          >
                                            <CheckCircle2
                                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                                isDone
                                                  ? 'text-[#188038]'
                                                  : 'text-[#DADCE0]'
                                              }`}
                                            />
                                            <span>{lesson.title}</span>
                                          </button>
                                        </li>
                                      );
                                    })}
                                </ul>
                              </div>
                            )}
                          </div>

                          {/* Selected Lesson Area */}
                          <div className="lg:col-span-8">
                            {selectedLesson ? (
                              <div className="rounded-xl border border-[#DADCE0] bg-white p-6">
                                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DADCE0] pb-4">
                                  <div>
                                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4285F4]">
                                      {selectedLesson.lessonType === 'video' ? (
                                        <PlayCircle className="h-4 w-4" />
                                      ) : (
                                        <FileText className="h-4 w-4" />
                                      )}
                                      <span className="capitalize">
                                        {selectedLesson.lessonType} Lesson
                                      </span>
                                      {selectedLesson.durationLabel && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="text-[#5F6368]">
                                            {selectedLesson.durationLabel}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                    <h3 className="mt-1.5 text-xl font-bold text-[#202124]">
                                      {selectedLesson.title}
                                    </h3>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={
                                      togglingLessonId === selectedLesson.id
                                    }
                                    onClick={() =>
                                      void handleToggleComplete(selectedLesson)
                                    }
                                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                      completedMap.get(selectedLesson.id)
                                        ? 'border border-[#CEEAD6] bg-[#E6F4EA] text-[#188038]'
                                        : 'g-btn-primary'
                                    }`}
                                  >
                                    {togglingLessonId === selectedLesson.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <CheckCircle2 className="h-4 w-4" />
                                    )}
                                    <span>
                                      {completedMap.get(selectedLesson.id)
                                        ? 'Completed'
                                        : 'Mark Lesson Complete'}
                                    </span>
                                  </button>
                                </div>

                                {selectedLesson.summary && (
                                  <p className="mt-4 text-sm font-medium text-[#202124]">
                                    {selectedLesson.summary}
                                  </p>
                                )}

                                {selectedLesson.videoUrl &&
                                  selectedLesson.videoUrl.startsWith(
                                    'https://'
                                  ) && (
                                    <div className="mt-5 rounded-xl border border-[#D2E3FC] bg-[#E8F0FE] p-4">
                                      <p className="text-xs font-semibold uppercase tracking-wider text-[#174EA6]">
                                        Lesson Video Link
                                      </p>
                                      <a
                                        href={selectedLesson.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#174EA6] hover:underline"
                                      >
                                        <PlayCircle className="h-4 w-4" />
                                        <span>Open Video Walkthrough</span>
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      </a>
                                    </div>
                                  )}

                                {selectedLesson.content && (
                                  <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#202124]">
                                    {selectedLesson.content}
                                  </div>
                                )}

                                {selectedLesson.resourceUrl &&
                                  selectedLesson.resourceUrl.startsWith(
                                    'https://'
                                  ) && (
                                    <div className="mt-6 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-4">
                                      <p className="text-xs font-semibold uppercase tracking-wider text-[#188038]">
                                        Study Resource
                                      </p>
                                      <a
                                        href={selectedLesson.resourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#188038] hover:underline"
                                      >
                                        <FileText className="h-4 w-4" />
                                        <span>
                                          {selectedLesson.resourceLabel ||
                                            'Download / Open Resource'}
                                        </span>
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      </a>
                                    </div>
                                  )}
                              </div>
                            ) : (
                              <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
                                Select a lesson from the curriculum outline to
                                begin studying.
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </section>
                  )}
              </div>
            ) : activeTab === 'announcements' ? (
              <div className="g-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DADCE0] pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[#202124]">
                      Course &amp; Platform Announcements
                    </h2>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      Published updates from QuettaSoft instructors and
                      administration.
                    </p>
                  </div>
                  <Link
                    to="/updates"
                    className="text-xs font-semibold text-[#4285F4] hover:text-[#174EA6]"
                  >
                    View Public Updates Page
                  </Link>
                </div>

                {updates.filter((u) => u.published).length === 0 ? (
                  <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
                    No announcements published at this time.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {updates
                      .filter((u) => u.published)
                      .map((post) => (
                        <article
                          key={post.id}
                          className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
                        >
                          <div className="flex items-center gap-2 text-xs text-[#4285F4]">
                            <span className="font-semibold">{post.category}</span>
                            <span aria-hidden="true" className="text-[#DADCE0]">
                              ·
                            </span>
                            <time className="tabular-nums text-[#5F6368]">
                              {post.publishDate}
                            </time>
                          </div>
                          <h3 className="mt-2 text-base font-semibold text-[#202124]">
                            {post.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#5F6368]">
                            {post.summary}
                          </p>
                          <Link
                            to={`/updates/${post.slug}`}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4285F4] hover:underline"
                          >
                            <span>Read Full Notice</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </article>
                      ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveProfile}
                  className="g-card rounded-2xl p-6 sm:p-8 lg:col-span-7"
                >
                  <h2 className="text-lg font-semibold text-[#202124]">
                    Profile Details
                  </h2>
                  <p className="mt-1 text-xs text-[#5F6368]">
                    Only your own profile record is accessible here. Role and
                    account status cannot be edited by non-administrators.
                  </p>

                  {saveError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-3.5 text-xs text-[#D93025]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{saveError}</span>
                    </div>
                  )}

                  {saveMessage && (
                    <div
                      role="status"
                      className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-3.5 text-xs text-[#188038]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{saveMessage}</span>
                    </div>
                  )}

                  <div className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="block text-sm font-medium text-[#202124]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="profile-name"
                        type="text"
                        required
                        maxLength={120}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-email"
                        className="block text-sm font-medium text-[#202124]"
                      >
                        Verified Email
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        disabled
                        value={firebaseUser.email || ''}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F1F3F4] px-3.5 text-sm text-[#5F6368]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-phone"
                        className="block text-sm font-medium text-[#202124]"
                      >
                        Phone / WhatsApp (optional)
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        maxLength={32}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03XX XXXXXXX"
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-org"
                        className="block text-sm font-medium text-[#202124]"
                      >
                        School / Organization (optional)
                      </label>
                      <input
                        id="profile-org"
                        type="text"
                        maxLength={160}
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Optional institution or business"
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3.5 text-sm text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="g-btn-primary mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
                  >
                    {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
                  </button>
                </form>

                <aside className="space-y-6 lg:col-span-5">
                  <div className="g-card rounded-2xl p-6">
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="h-5 w-5 text-[#4285F4]" />
                      <h2 className="text-base font-semibold text-[#202124]">
                        Need Enrolment Support?
                      </h2>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
                      Your student account is synced with Cloud Firestore.
                      Message QuettaSoft directly if you need guidance choosing
                      a course track or confirming fee/batch details.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        to="/courses"
                        className="g-btn-secondary inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-xs font-medium"
                      >
                        Browse Courses
                      </Link>
                      <a
                        href={siteSettings.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-4 py-2 text-xs font-semibold text-[#188038] hover:bg-[#CEEAD6] transition-colors"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
