import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Database,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  deleteCourseAdmin,
  deleteCourseLessonAdmin,
  deleteCourseModuleAdmin,
  fetchAllCourseLessonsAdmin,
  fetchAllCourseModulesAdmin,
  fetchAllCoursesAdmin,
  saveCourseAdmin,
  saveCourseLessonAdmin,
  saveCourseModuleAdmin,
  seedStarterLmsCurriculum,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import type {
  CourseCategory,
  CourseItem,
  CourseLesson,
  CourseLevel,
  CourseModule,
  LessonType,
} from '../../types/content';

const CATEGORIES: CourseCategory[] = [
  'Web Development',
  'Python Programming',
  'Full Stack Development',
  'Computer Fundamentals',
  'MS Office',
];

const LEVELS: CourseLevel[] = ['Foundation', 'Beginner', 'Intermediate'];
const LESSON_TYPES: LessonType[] = ['text', 'video', 'resource'];

export function AdminCoursesLmsTab() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [seedingLms, setSeedingLms] = useState(false);

  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [savingCourse, setSavingCourse] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const [curriculumCourse, setCurriculumCourse] = useState<CourseItem | null>(
    null
  );
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [loadingCurriculum, setLoadingCurriculum] = useState(false);

  const [newModTitle, setNewModTitle] = useState('');
  const [newModDesc, setNewModDesc] = useState('');
  const [savingMod, setSavingMod] = useState(false);

  const [newLessonModuleId, setNewLessonModuleId] = useState('');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonSummary, setNewLessonSummary] = useState('');
  const [newLessonType, setNewLessonType] = useState<LessonType>('text');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
  const [newLessonResourceUrl, setNewLessonResourceUrl] = useState('');
  const [newLessonResourceLabel, setNewLessonResourceLabel] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('');
  const [savingLesson, setSavingLesson] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAllCoursesAdmin();
      setCourses(rows);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to load courses.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const loadCurriculum = async (course: CourseItem) => {
    setCurriculumCourse(course);
    setLoadingCurriculum(true);
    setError(null);
    try {
      const [mods, les] = await Promise.all([
        fetchAllCourseModulesAdmin(course.id),
        fetchAllCourseLessonsAdmin(course.id),
      ]);
      setModules(mods);
      setLessons(les);
      if (mods.length > 0) {
        setNewLessonModuleId(mods[0].id);
      } else {
        setNewLessonModuleId('');
      }
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to load course modules.'));
    } finally {
      setLoadingCurriculum(false);
    }
  };

  const handleSeedCurriculum = async () => {
    setSeedingLms(true);
    setError(null);
    setNotice(null);
    try {
      const count = await seedStarterLmsCurriculum();
      setNotice(
        `Seeded ${count} starter LMS documents (courses, modules, and orientation lessons).`
      );
      await loadCourses();
      if (curriculumCourse) {
        await loadCurriculum(curriculumCourse);
      }
    } catch (err) {
      setError(
        getReadableErrorMessage(err, 'Failed to seed starter LMS curriculum.')
      );
    } finally {
      setSeedingLms(false);
    }
  };

  const handleStartNewCourse = () => {
    setEditingCourse({
      id: '',
      slug: '',
      title: '',
      category: 'Web Development',
      shortDescription: '',
      overview: '',
      level: 'Beginner',
      duration: null,
      fee: null,
      prerequisites: null,
      learningFocus: [],
      syllabusNote:
        'Detailed module breakdown, duration, and batch fee are managed by QuettaSoft administrators.',
      featured: false,
      published: true,
      isPlaceholder: false,
    });
  };

  const handleSaveCourse = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    if (
      editingCourse.title.trim().length < 2 ||
      editingCourse.shortDescription.trim().length < 10 ||
      editingCourse.overview.trim().length < 10
    ) {
      setError(
        'Course title (2+ chars), summary (10+ chars), and overview (10+ chars) are required.'
      );
      return;
    }

    setSavingCourse(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await saveCourseAdmin(editingCourse);
      setCourses((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved];
      });
      setEditingCourse(null);
      setNotice(`Saved course "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not save course.'));
    } finally {
      setSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    setError(null);
    setNotice(null);
    try {
      await deleteCourseAdmin(courseId);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      if (curriculumCourse?.id === courseId) {
        setCurriculumCourse(null);
      }
      setConfirmDeleteKey(null);
      setNotice('Course deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete course.'));
    }
  };

  const handleAddModule = async (e: FormEvent) => {
    e.preventDefault();
    if (!curriculumCourse || newModTitle.trim().length < 2) {
      setError('Module title must be at least 2 characters.');
      return;
    }
    setSavingMod(true);
    setError(null);
    try {
      const saved = await saveCourseModuleAdmin({
        id: '',
        courseId: curriculumCourse.id,
        orderIndex: modules.length + 1,
        title: newModTitle,
        description: newModDesc,
        published: true,
      });
      const next = [...modules, saved].sort(
        (a, b) => a.orderIndex - b.orderIndex
      );
      setModules(next);
      if (!newLessonModuleId) setNewLessonModuleId(saved.id);
      setNewModTitle('');
      setNewModDesc('');
      setNotice(`Added module "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save module.'));
    } finally {
      setSavingMod(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!curriculumCourse) return;
    setError(null);
    try {
      await deleteCourseModuleAdmin(curriculumCourse.id, moduleId);
      setModules((prev) => prev.filter((m) => m.id !== moduleId));
      setConfirmDeleteKey(null);
      setNotice('Module removed.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete module.'));
    }
  };

  const handleAddLesson = async (e: FormEvent) => {
    e.preventDefault();
    if (!curriculumCourse) return;
    if (!newLessonModuleId) {
      setError('Create or select a module before adding a lesson.');
      return;
    }
    if (newLessonTitle.trim().length < 2) {
      setError('Lesson title must be at least 2 characters.');
      return;
    }
    setSavingLesson(true);
    setError(null);
    try {
      const saved = await saveCourseLessonAdmin({
        id: '',
        courseId: curriculumCourse.id,
        moduleId: newLessonModuleId,
        orderIndex: lessons.length + 1,
        title: newLessonTitle,
        summary: newLessonSummary,
        lessonType: newLessonType,
        content: newLessonContent,
        videoUrl: newLessonVideoUrl,
        resourceUrl: newLessonResourceUrl,
        resourceLabel: newLessonResourceLabel,
        durationLabel: newLessonDuration,
        published: true,
      });
      setLessons((prev) =>
        [...prev, saved].sort((a, b) => a.orderIndex - b.orderIndex)
      );
      setNewLessonTitle('');
      setNewLessonSummary('');
      setNewLessonContent('');
      setNewLessonVideoUrl('');
      setNewLessonResourceUrl('');
      setNewLessonResourceLabel('');
      setNewLessonDuration('');
      setNotice(`Added lesson "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to add lesson.'));
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!curriculumCourse) return;
    setError(null);
    try {
      await deleteCourseLessonAdmin(curriculumCourse.id, lessonId);
      setLessons((prev) => prev.filter((l) => l.id !== lessonId));
      setConfirmDeleteKey(null);
      setNotice('Lesson deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete lesson.'));
    }
  };

  return (
    <section className="g-card rounded-2xl p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#4285F4]" />
          <h2 className="text-lg font-semibold text-[#202124]">
            Courses &amp; LMS Curriculum ({courses.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seedingLms}
            onClick={() => void handleSeedCurriculum()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#188038]/30 bg-[#E6F4EA] px-3.5 py-1.5 text-xs font-semibold text-[#188038] hover:bg-[#CEEAD6] disabled:opacity-60"
          >
            {seedingLms ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
            <span>Seed Starter LMS Modules</span>
          </button>

          <button
            type="button"
            onClick={handleStartNewCourse}
            className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Course</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadCourses()}
            className="g-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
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

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-3.5 text-xs text-[#188038]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {editingCourse && (
        <form
          onSubmit={handleSaveCourse}
          className="rounded-xl border border-[#AECBFA] bg-[#F8FAFD] p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-[#174EA6]">
            {editingCourse.id
              ? `Edit Course: ${editingCourse.title}`
              : 'Create Course'}
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Course Title *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={editingCourse.title}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, title: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                maxLength={120}
                value={editingCourse.slug}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, slug: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Category
              </label>
              <select
                value={editingCourse.category}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    category: e.target.value as CourseCategory,
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Skill Level
              </label>
              <select
                value={editingCourse.level}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    level: e.target.value as CourseLevel,
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Duration (optional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={editingCourse.duration || ''}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    duration: e.target.value || null,
                  })
                }
                placeholder="e.g., 8 Weeks"
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Fee (optional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={editingCourse.fee || ''}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    fee: e.target.value || null,
                  })
                }
                placeholder="e.g., PKR 12,000"
                className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#202124]">
              Short Description (min 10 chars) *
            </label>
            <textarea
              rows={2}
              required
              maxLength={500}
              value={editingCourse.shortDescription}
              onChange={(e) =>
                setEditingCourse({
                  ...editingCourse,
                  shortDescription: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#202124]">
              Detailed Overview (min 10 chars) *
            </label>
            <textarea
              rows={3}
              required
              maxLength={3000}
              value={editingCourse.overview}
              onChange={(e) =>
                setEditingCourse({
                  ...editingCourse,
                  overview: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#202124]">
              Learning Focus Topics (one per line)
            </label>
            <textarea
              rows={3}
              value={editingCourse.learningFocus.join('\n')}
              onChange={(e) =>
                setEditingCourse({
                  ...editingCourse,
                  learningFocus: e.target.value.split('\n'),
                })
              }
              className="mt-1 w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#202124]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editingCourse.published}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    published: e.target.checked,
                  })
                }
                className="accent-[#4285F4]"
              />
              <span>Published on Website</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editingCourse.featured}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    featured: e.target.checked,
                  })
                }
                className="accent-[#4285F4]"
              />
              <span>Featured on Homepage</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={savingCourse}
              className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
            >
              {savingCourse && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Course</span>
            </button>
            <button
              type="button"
              onClick={() => setEditingCourse(null)}
              className="g-btn-secondary inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => (
          <article
            key={course.id}
            className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#4285F4]">
                  {course.category} · {course.level} ·{' '}
                  {course.published ? 'Published' : 'Draft'}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-[#202124]">
                  {course.title}
                </h3>
                <p className="mt-1 text-xs text-[#5F6368] line-clamp-2">
                  {course.shortDescription}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadCurriculum(course)}
                className="g-btn-primary inline-flex min-h-[34px] items-center rounded-lg px-3 py-1 text-xs font-semibold"
              >
                Modules &amp; Lessons
              </button>
              <button
                type="button"
                onClick={() => setEditingCourse(course)}
                className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-3 py-1 text-xs font-medium"
              >
                Edit Details
              </button>
              {confirmDeleteKey === `crs:${course.id}` ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCourse(course.id)}
                    className="inline-flex min-h-[34px] items-center rounded-lg bg-[#D93025] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteKey(null)}
                    className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteKey(`crs:${course.id}`)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D93025]/30 bg-white px-3 py-1 text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {curriculumCourse && (
        <div className="rounded-xl border border-[#AECBFA] bg-[#F8FAFD] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DADCE0] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
                Curriculum Manager
              </p>
              <h3 className="mt-1 text-lg font-bold text-[#202124]">
                {curriculumCourse.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCurriculumCourse(null)}
              className="g-btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              Close Curriculum
            </button>
          </div>

          {loadingCurriculum ? (
            <div className="flex items-center gap-2 text-xs text-[#5F6368]">
              <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" />
              <span>Loading modules &amp; lessons...</span>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-[#174EA6]">
                  Modules ({modules.length})
                </h4>

                <div className="space-y-2.5">
                  {modules.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#DADCE0] bg-white p-3.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#202124]">
                          {m.orderIndex}. {m.title}
                        </p>
                        {m.description && (
                          <p className="mt-0.5 text-xs text-[#5F6368]">
                            {m.description}
                          </p>
                        )}
                      </div>
                      {confirmDeleteKey === `mod:${m.id}` ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleDeleteModule(m.id)}
                            className="rounded bg-[#D93025] px-2 py-1 text-[11px] font-semibold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="rounded border border-[#DADCE0] px-2 py-1 text-[11px] text-[#5F6368]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(`mod:${m.id}`)}
                          className="text-xs text-[#5F6368] hover:text-[#D93025]"
                          aria-label={`Delete module ${m.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddModule}
                  className="rounded-xl border border-[#DADCE0] bg-white p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#202124]">
                    Add New Module
                  </p>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={newModTitle}
                    onChange={(e) => setNewModTitle(e.target.value)}
                    placeholder="Module title (e.g., Module 2: Core Logic)"
                    className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                  />
                  <input
                    type="text"
                    maxLength={1000}
                    value={newModDesc}
                    onChange={(e) => setNewModDesc(e.target.value)}
                    placeholder="Short module description"
                    className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                  />
                  <button
                    type="submit"
                    disabled={savingMod}
                    className="g-btn-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                  >
                    {savingMod && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Add Module</span>
                  </button>
                </form>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-[#174EA6]">
                  Protected Lessons ({lessons.length})
                </h4>

                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {lessons.map((l) => (
                    <div
                      key={l.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#DADCE0] bg-white p-3.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#202124]">
                          {l.orderIndex}. {l.title}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[#4285F4]">
                          {l.lessonType}
                          {l.durationLabel ? ` · ${l.durationLabel}` : ''}
                        </p>
                      </div>
                      {confirmDeleteKey === `les:${l.id}` ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleDeleteLesson(l.id)}
                            className="rounded bg-[#D93025] px-2 py-1 text-[11px] font-semibold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="rounded border border-[#DADCE0] px-2 py-1 text-[11px] text-[#5F6368]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(`les:${l.id}`)}
                          className="text-xs text-[#5F6368] hover:text-[#D93025]"
                          aria-label={`Delete lesson ${l.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddLesson}
                  className="rounded-xl border border-[#DADCE0] bg-white p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#202124]">
                    Add New Protected Lesson
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <select
                      value={newLessonModuleId}
                      onChange={(e) => setNewLessonModuleId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-2.5 text-xs text-[#202124]"
                    >
                      <option value="">Select module</option>
                      {modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newLessonType}
                      onChange={(e) =>
                        setNewLessonType(e.target.value as LessonType)
                      }
                      className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-2.5 text-xs text-[#202124]"
                    >
                      {LESSON_TYPES.map((t) => (
                        <option key={t} value={t}>
                          Type: {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={newLessonTitle}
                      onChange={(e) => setNewLessonTitle(e.target.value)}
                      placeholder="Lesson title *"
                      className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                    />
                    <input
                      type="text"
                      maxLength={60}
                      value={newLessonDuration}
                      onChange={(e) => setNewLessonDuration(e.target.value)}
                      placeholder="Duration (e.g., 20 min)"
                      className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                    />
                  </div>

                  <input
                    type="text"
                    maxLength={500}
                    value={newLessonSummary}
                    onChange={(e) => setNewLessonSummary(e.target.value)}
                    placeholder="Lesson summary"
                    className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                  />

                  <textarea
                    rows={3}
                    maxLength={15000}
                    value={newLessonContent}
                    onChange={(e) => setNewLessonContent(e.target.value)}
                    placeholder="Lesson notes / content..."
                    className="w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] p-2.5 text-xs text-[#202124]"
                  />

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="url"
                      maxLength={500}
                      value={newLessonVideoUrl}
                      onChange={(e) => setNewLessonVideoUrl(e.target.value)}
                      placeholder="Video URL (https://...)"
                      className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                    />
                    <input
                      type="url"
                      maxLength={500}
                      value={newLessonResourceUrl}
                      onChange={(e) => setNewLessonResourceUrl(e.target.value)}
                      placeholder="Resource URL (https://...)"
                      className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                    />
                  </div>

                  <input
                    type="text"
                    maxLength={120}
                    value={newLessonResourceLabel}
                    onChange={(e) => setNewLessonResourceLabel(e.target.value)}
                    placeholder="Resource button label (optional)"
                    className="h-9 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124]"
                  />

                  <button
                    type="submit"
                    disabled={savingLesson}
                    className="g-btn-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                  >
                    {savingLesson && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Add Lesson</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
