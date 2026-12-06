import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  MessageSquare,
  XCircle,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  usePublicCourses,
  usePublicSiteSettings,
} from '../hooks/usePublicContent';
import { useAuth } from '../context/AuthContext';
import {
  cancelPendingEnrollment,
  fetchPublishedCourseModules,
  fetchStudentCourseEnrollment,
  requestCourseEnrollment,
} from '../lib/firestoreContent';
import { getReadableErrorMessage } from '../lib/firestoreErrors';
import type { CourseModule, EnrollmentRecord } from '../types/content';
import { NotFoundPage } from './NotFoundPage';

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { courses } = usePublicCourses();
  const siteSettings = usePublicSiteSettings();
  const { authReady, firebaseUser, profile } = useAuth();
  const course = courses.find((c) => c.slug === slug && c.published);

  usePageMeta({
    title: course ? `${course.title} Course` : 'Course Not Found',
    description: course
      ? course.shortDescription
      : 'Requested QuettaSoft course could not be found.',
  });

  const [modules, setModules] = useState<CourseModule[]>([]);
  const [loadingModules, setLoadingModules] = useState(false);

  const [enrollment, setEnrollment] = useState<EnrollmentRecord | null>(null);
  const [loadingEnrollment, setLoadingEnrollment] = useState(false);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!course) return;
    let active = true;
    setLoadingModules(true);
    fetchPublishedCourseModules(course.id)
      .then((rows) => {
        if (active) setModules(rows);
      })
      .catch(() => {
        if (active) setModules([]);
      })
      .finally(() => {
        if (active) setLoadingModules(false);
      });
    return () => {
      active = false;
    };
  }, [course?.id]);

  useEffect(() => {
    if (!authReady || !firebaseUser || !course) {
      setEnrollment(null);
      return;
    }
    let active = true;
    setLoadingEnrollment(true);
    fetchStudentCourseEnrollment(firebaseUser.uid, course.id)
      .then((record) => {
        if (active) setEnrollment(record);
      })
      .catch(() => {
        if (active) setEnrollment(null);
      })
      .finally(() => {
        if (active) setLoadingEnrollment(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, firebaseUser, course?.id]);

  if (!course) {
    return <NotFoundPage />;
  }

  const relatedCourses = courses
    .filter((c) => c.published && c.slug !== course.slug)
    .slice(0, 3);

  const handleRequestEnrollment = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.email) return;

    setSubmitting(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const created = await requestCourseEnrollment({
        studentUid: firebaseUser.uid,
        studentName:
          profile?.displayName || firebaseUser.displayName || 'Student',
        studentEmail: profile?.email || firebaseUser.email,
        course,
        note,
      });
      setEnrollment(created);
      setNote('');
      setActionSuccess(
        'Enrolment request submitted. An administrator will review and activate your course access.'
      );
    } catch (err) {
      setActionError(
        getReadableErrorMessage(
          err,
          'Could not submit your enrolment request right now.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelPending = async () => {
    if (!firebaseUser) return;
    setSubmitting(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      await cancelPendingEnrollment(firebaseUser.uid, course.id);
      setEnrollment(null);
      setActionSuccess('Your pending enrolment request has been withdrawn.');
    } catch (err) {
      setActionError(
        getReadableErrorMessage(err, 'Could not withdraw enrolment request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8FAFD] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#4285F4] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#4285F4]" />
          <span>Back to Courses</span>
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6368]">
              <span className="font-semibold text-[#4285F4]">
                {course.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>Level: {course.level}</span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
              {course.title}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              {course.overview}
            </p>

            <div className="mt-10 space-y-8">
              <section className="g-card rounded-2xl p-6 sm:p-8">
                <h2 className="text-lg font-semibold text-[#202124]">
                  Core Learning Focus
                </h2>
                <ul className="mt-4 space-y-3">
                  {course.learningFocus.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-start gap-3 text-sm text-[#202124]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#E6F4EA] text-[#188038]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="g-card rounded-2xl p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-[#202124]">
                    Curriculum Modules &amp; Lesson Access
                  </h2>
                  {modules.length > 0 && (
                    <span className="font-mono text-xs font-medium tabular-nums text-[#4285F4]">
                      {modules.length}{' '}
                      {modules.length === 1 ? 'Module' : 'Modules'}
                    </span>
                  )}
                </div>

                {loadingModules ? (
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#5F6368]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
                    <span>Loading published syllabus outline...</span>
                  </div>
                ) : modules.length > 0 ? (
                  <div className="mt-5 space-y-3">
                    {modules.map((mod) => (
                      <div
                        key={mod.id}
                        className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#202124]">
                              {mod.title}
                            </p>
                            {mod.description && (
                              <p className="mt-1 text-xs leading-relaxed text-[#5F6368]">
                                {mod.description}
                              </p>
                            )}
                          </div>
                          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#5F6368]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
                    {course.syllabusNote}
                  </p>
                )}

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#D2E3FC] bg-[#E8F0FE]/70 p-4 text-xs leading-relaxed text-[#174EA6]">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#4285F4]" />
                  <span>
                    Full lesson materials, video walkthroughs, and progress
                    tracking unlock inside your Student Learning Portal once your
                    enrolment request is approved by QuettaSoft administrators.
                  </span>
                </div>
              </section>
            </div>
          </div>

          {/* Course Details & Live Enrolment Card */}
          <aside className="lg:col-span-4">
            <div className="g-card rounded-2xl p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-[#202124]">
                Course Details &amp; Enrolment
              </h2>

              <dl className="mt-4 space-y-3.5 border-y border-[#DADCE0] py-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#5F6368]">Skill Level</dt>
                  <dd className="font-semibold text-[#202124]">{course.level}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#5F6368]">Duration</dt>
                  <dd className="font-medium text-[#202124]">
                    {course.duration ?? 'Details coming soon'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#5F6368]">Fee</dt>
                  <dd className="font-medium text-[#202124]">
                    {course.fee ?? 'Contact for details'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#5F6368]">Prerequisites</dt>
                  <dd className="text-right font-medium text-[#202124]">
                    {course.prerequisites ?? 'Open to beginners'}
                  </dd>
                </div>
              </dl>

              {actionError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-3 text-xs text-[#D93025]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {actionSuccess && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-[#188038]/30 bg-[#E6F4EA] p-3 text-xs text-[#188038]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{actionSuccess}</span>
                </div>
              )}

              {/* Live Student Enrolment State */}
              <div className="mt-5">
                {!authReady || loadingEnrollment ? (
                  <div className="flex items-center gap-2 rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-3.5 text-xs text-[#5F6368]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
                    <span>Checking enrolment status...</span>
                  </div>
                ) : !firebaseUser ? (
                  <div className="space-y-3">
                    <Link
                      to="/login"
                      className="g-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                    >
                      <span>Sign In to Enrol</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/contact?inquiry=course&course=${course.slug}`}
                      className="g-btn-secondary inline-flex min-h-[42px] w-full items-center justify-center rounded-lg px-4 py-2 text-xs font-medium"
                    >
                      Ask Before Signing In
                    </Link>
                  </div>
                ) : enrollment &&
                  (enrollment.status === 'approved' ||
                    enrollment.status === 'completed') ? (
                  <div className="space-y-3 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#188038]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {enrollment.status === 'completed'
                          ? 'Course Completed'
                          : 'Enrolment Approved'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#202124]">
                      Your access to protected modules and lessons for{' '}
                      <strong className="font-semibold">{course.title}</strong>{' '}
                      is active.
                    </p>
                    <Link
                      to={`/student?course=${course.id}`}
                      className="g-btn-primary inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>Open Course Lessons</span>
                    </Link>
                  </div>
                ) : enrollment && enrollment.status === 'pending' ? (
                  <div className="space-y-3 rounded-xl border border-[#F9AB00]/40 bg-[#FEF7E0] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#B06000]">
                      <Clock className="h-4 w-4" />
                      <span>Enrolment Request Pending</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#5F6368]">
                      Your request has been saved. An administrator will review
                      and approve your seat shortly.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to="/student"
                        className="inline-flex min-h-[38px] items-center rounded-lg border border-[#DADCE0] bg-white px-3 py-1.5 text-xs font-medium text-[#202124] hover:border-[#4285F4]"
                      >
                        View in Student Portal
                      </Link>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleCancelPending()}
                        className="inline-flex min-h-[38px] items-center rounded-lg border border-[#D93025]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6] disabled:opacity-60"
                      >
                        Withdraw Request
                      </button>
                    </div>
                  </div>
                ) : enrollment && enrollment.status === 'rejected' ? (
                  <div className="space-y-3 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D93025]">
                      <XCircle className="h-4 w-4" />
                      <span>Enrolment Not Approved</span>
                    </div>
                    {enrollment.adminRemarks && (
                      <p className="text-xs leading-relaxed text-[#202124]">
                        Note: {enrollment.adminRemarks}
                      </p>
                    )}
                    <Link
                      to={`/contact?inquiry=course&course=${course.slug}`}
                      className="inline-flex min-h-[38px] items-center rounded-lg border border-[#DADCE0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#202124] hover:border-[#4285F4]"
                    >
                      Contact Administration
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleRequestEnrollment} className="space-y-3">
                    <div>
                      <label
                        htmlFor="enroll-note"
                        className="block text-xs font-medium text-[#202124]"
                      >
                        Optional Note (preferred timing or background)
                      </label>
                      <textarea
                        id="enroll-note"
                        rows={2}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g., Looking for evening batch guidance..."
                        className="mt-1.5 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] p-2.5 text-xs text-[#202124] placeholder:text-[#5F6368]/60 focus:border-[#4285F4] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="g-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>
                        {submitting
                          ? 'Submitting Request...'
                          : 'Request Course Enrolment'}
                      </span>
                    </button>
                  </form>
                )}

                <a
                  href={`${siteSettings.whatsappHref}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum QuettaSoft, I would like information about the ${course.title} course.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-4 py-2 text-xs font-semibold text-[#188038] hover:bg-[#CEEAD6] transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>

              <div className="mt-6 border-t border-[#DADCE0] pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                  More Courses
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {relatedCourses.map((rel) => (
                    <li key={rel.id}>
                      <Link
                        to={`/courses/${rel.slug}`}
                        className="text-[#5F6368] hover:text-[#4285F4] transition-colors"
                      >
                        {rel.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
