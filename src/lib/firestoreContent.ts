import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  BRAND_INFO,
  COURSES,
  PORTFOLIO_PROJECTS,
  SERVICES,
  UPDATES,
} from '../data/siteContent';
import type {
  AccountStatus,
  CourseItem,
  CourseLesson,
  CourseModule,
  EnrollmentRecord,
  EnrollmentStatus,
  InquiryRecord,
  InquiryStatus,
  LessonProgressRecord,
  PaymentStatus,
  PortfolioProject,
  ServiceItem,
  SiteSettingsRecord,
  UpdatePost,
  UserProfile,
} from '../types/content';

export interface CreateInquiryInput {
  name: string;
  email: string;
  phone: string;
  organization: string;
  inquiryType: 'Business Service' | 'Course Enquiry' | 'General';
  interest: string;
  message: string;
  consent: boolean;
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return base || `item-${Date.now()}`;
}

function sanitizeHttpsUrl(url?: string | null): string {
  const trimmed = (url || '').trim().slice(0, 500);
  if (!trimmed) return '';
  if (!trimmed.startsWith('https://')) {
    throw new Error('Links and video URLs must begin with https://');
  }
  return trimmed;
}

/* -------------------------------------------------------------------------- */
/*  PUBLIC CATALOG & INQUIRIES                                                */
/* -------------------------------------------------------------------------- */

export async function submitInquiryToFirestore(
  input: CreateInquiryInput
): Promise<string> {
  const id = generateDocId('inq');
  const path = `inquiries/${id}`;

  const payload: Record<string, unknown> = {
    id,
    name: input.name.trim().slice(0, 120),
    email: input.email.trim().slice(0, 200),
    phone: input.phone.trim().slice(0, 32),
    organization: input.organization.trim().slice(0, 160),
    inquiryType: input.inquiryType,
    interest: input.interest.trim().slice(0, 160),
    message: input.message.trim().slice(0, 2500),
    consent: true,
    status: 'new',
    submittedByUid: auth.currentUser?.uid ?? null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchPublishedServices(): Promise<{
  items: ServiceItem[];
  fromFirestore: boolean;
}> {
  const path = 'services';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: SERVICES.filter((s) => s.published), fromFirestore: false };
    }
    const items = snap.docs
      .map((d) => d.data() as ServiceItem)
      .sort((a, b) => a.index.localeCompare(b.index));
    return { items, fromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedCourses(): Promise<{
  items: CourseItem[];
  fromFirestore: boolean;
}> {
  const path = 'courses';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: COURSES.filter((c) => c.published), fromFirestore: false };
    }
    const items = snap.docs.map((d) => d.data() as CourseItem);
    return { items, fromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedPortfolio(): Promise<{
  items: PortfolioProject[];
  fromFirestore: boolean;
}> {
  const path = 'portfolioProjects';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        items: PORTFOLIO_PROJECTS.filter((p) => p.published),
        fromFirestore: false,
      };
    }
    const items = snap.docs.map((d) => d.data() as PortfolioProject);
    return { items, fromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedUpdates(): Promise<{
  items: UpdatePost[];
  fromFirestore: boolean;
}> {
  const path = 'updates';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: UPDATES.filter((u) => u.published), fromFirestore: false };
    }
    const items = snap.docs.map((d) => d.data() as UpdatePost);
    return { items, fromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/* -------------------------------------------------------------------------- */
/*  PHASE 3 STUDENT LMS: ENROLMENTS, MODULES, PROTECTED LESSONS & PROGRESS    */
/* -------------------------------------------------------------------------- */

export async function fetchPublishedCourseModules(
  courseId: string
): Promise<CourseModule[]> {
  const path = `courses/${courseId}/modules`;
  try {
    const q = query(
      collection(db, 'courses', courseId, 'modules'),
      where('published', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as CourseModule)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStudentCourseEnrollment(
  studentUid: string,
  courseId: string
): Promise<EnrollmentRecord | null> {
  const enrollmentId = `${studentUid}__${courseId}`;
  const path = `enrollments/${enrollmentId}`;
  try {
    const snap = await getDoc(doc(db, 'enrollments', enrollmentId));
    return snap.exists() ? (snap.data() as EnrollmentRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchStudentEnrollments(
  studentUid: string
): Promise<EnrollmentRecord[]> {
  const path = 'enrollments';
  try {
    const q = query(
      collection(db, path),
      where('studentUid', '==', studentUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EnrollmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function requestCourseEnrollment(input: {
  studentUid: string;
  studentName: string;
  studentEmail: string;
  course: CourseItem;
  note?: string;
}): Promise<EnrollmentRecord> {
  const enrollmentId = `${input.studentUid}__${input.course.id}`;
  const path = `enrollments/${enrollmentId}`;
  const cleanNote = (input.note || '').trim().slice(0, 500);

  const docPayload: Record<string, unknown> = {
    id: enrollmentId,
    studentUid: input.studentUid,
    studentName: input.studentName.trim().slice(0, 120) || 'Student',
    studentEmail: input.studentEmail.trim().slice(0, 200),
    courseId: input.course.id,
    courseSlug: input.course.slug,
    courseTitle: input.course.title.trim().slice(0, 160),
    note: cleanNote,
    status: 'pending',
    paymentStatus: 'not_required',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'enrollments', enrollmentId), docPayload);
    return {
      id: enrollmentId,
      studentUid: input.studentUid,
      studentName: docPayload.studentName as string,
      studentEmail: docPayload.studentEmail as string,
      courseId: input.course.id,
      courseSlug: input.course.slug,
      courseTitle: docPayload.courseTitle as string,
      note: cleanNote,
      status: 'pending',
      paymentStatus: 'not_required',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelPendingEnrollment(
  studentUid: string,
  courseId: string
): Promise<void> {
  const enrollmentId = `${studentUid}__${courseId}`;
  const path = `enrollments/${enrollmentId}`;
  try {
    await deleteDoc(doc(db, 'enrollments', enrollmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchProtectedCourseLessons(
  courseId: string
): Promise<CourseLesson[]> {
  const path = `courses/${courseId}/lessons`;
  try {
    const q = query(
      collection(db, 'courses', courseId, 'lessons'),
      where('published', '==', true),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as CourseLesson)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStudentCourseProgress(
  studentUid: string,
  courseId?: string
): Promise<LessonProgressRecord[]> {
  const path = 'lessonProgress';
  try {
    const constraints = [where('studentUid', '==', studentUid)];
    if (courseId) {
      constraints.push(where('courseId', '==', courseId));
    }
    const q = query(collection(db, path), ...constraints, limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LessonProgressRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setLessonCompletionProgress(input: {
  studentUid: string;
  courseId: string;
  moduleId: string;
  lessonId: string;
  completed: boolean;
}): Promise<LessonProgressRecord> {
  const progressId = `${input.studentUid}__${input.lessonId}`;
  const path = `lessonProgress/${progressId}`;
  const ref = doc(db, 'lessonProgress', progressId);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        completed: input.completed,
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: progressId,
        studentUid: input.studentUid,
        courseId: input.courseId,
        moduleId: input.moduleId,
        lessonId: input.lessonId,
        completed: input.completed,
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: progressId,
      studentUid: input.studentUid,
      courseId: input.courseId,
      moduleId: input.moduleId,
      lessonId: input.lessonId,
      completed: input.completed,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* -------------------------------------------------------------------------- */
/*  ADMIN PORTAL: INQUIRIES, ENROLMENTS, CMS & LMS MANAGEMENT                 */
/* -------------------------------------------------------------------------- */

export async function fetchAdminInquiries(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InquiryRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryAdminStatus(
  inquiryId: string,
  status: InquiryStatus,
  adminNotes: string
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      adminNotes: adminNotes.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllEnrollmentsAdmin(): Promise<EnrollmentRecord[]> {
  const path = 'enrollments';
  try {
    const q = query(
      collection(db, path),
      orderBy('updatedAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EnrollmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnrollmentAdmin(
  enrollmentId: string,
  updates: {
    status: EnrollmentStatus;
    paymentStatus: PaymentStatus;
    paymentReference: string;
    adminRemarks: string;
  }
): Promise<void> {
  const path = `enrollments/${enrollmentId}`;
  try {
    await updateDoc(doc(db, 'enrollments', enrollmentId), {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      paymentReference: updates.paymentReference.trim().slice(0, 120),
      adminRemarks: updates.adminRemarks.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => d.data() as ServiceItem)
      .sort((a, b) => a.index.localeCompare(b.index));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveServiceAdmin(
  service: ServiceItem
): Promise<ServiceItem> {
  const id = (service.id || generateDocId('srv')).replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const slug = slugify(service.slug || service.title) as ServiceItem['slug'];
  const path = `services/${id}`;
  const clean: ServiceItem = {
    id,
    slug,
    index: service.index.trim().slice(0, 10) || '01',
    title: service.title.trim().slice(0, 160),
    shortSummary: service.shortSummary.trim().slice(0, 500),
    detailedDescription: service.detailedDescription.trim().slice(0, 3000),
    deliverables: service.deliverables
      .map((d) => d.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 20),
    idealClients: service.idealClients
      .map((c) => c.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 20),
    benefits: service.benefits
      .map((b) => b.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 20),
    accentColor: service.accentColor,
    published: service.published,
  };

  try {
    await setDoc(doc(db, 'services', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceAdmin(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllCoursesAdmin(): Promise<CourseItem[]> {
  const path = 'courses';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as CourseItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCourseAdmin(course: CourseItem): Promise<CourseItem> {
  const id = (course.id || generateDocId('crs')).replace(/[^a-zA-Z0-9_-]/g, '');
  const slug = slugify(course.slug || course.title);
  const path = `courses/${id}`;
  const clean: CourseItem = {
    ...course,
    id,
    slug,
    title: course.title.trim().slice(0, 160),
    shortDescription: course.shortDescription.trim().slice(0, 500),
    overview: course.overview.trim().slice(0, 3000),
    duration: course.duration ? course.duration.trim().slice(0, 120) : null,
    fee: course.fee ? course.fee.trim().slice(0, 120) : null,
    prerequisites: course.prerequisites
      ? course.prerequisites.trim().slice(0, 300)
      : null,
    learningFocus: course.learningFocus
      .map((item) => item.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 25),
    syllabusNote: course.syllabusNote.trim().slice(0, 500),
  };

  try {
    await setDoc(doc(db, 'courses', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCourseAdmin(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllCourseModulesAdmin(
  courseId: string
): Promise<CourseModule[]> {
  const path = `courses/${courseId}/modules`;
  try {
    const snap = await getDocs(
      query(collection(db, 'courses', courseId, 'modules'), limit(100))
    );
    return snap.docs
      .map((d) => d.data() as CourseModule)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCourseModuleAdmin(
  moduleData: CourseModule
): Promise<CourseModule> {
  const id = (moduleData.id || generateDocId('mod')).replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const path = `courses/${moduleData.courseId}/modules/${id}`;
  const clean: CourseModule = {
    id,
    courseId: moduleData.courseId,
    orderIndex: Math.max(0, Math.min(1000, Math.round(moduleData.orderIndex))),
    title: moduleData.title.trim().slice(0, 160),
    description: moduleData.description.trim().slice(0, 1000),
    published: moduleData.published,
  };

  try {
    await setDoc(doc(db, 'courses', clean.courseId, 'modules', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCourseModuleAdmin(
  courseId: string,
  moduleId: string
): Promise<void> {
  const path = `courses/${courseId}/modules/${moduleId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId, 'modules', moduleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllCourseLessonsAdmin(
  courseId: string
): Promise<CourseLesson[]> {
  const path = `courses/${courseId}/lessons`;
  try {
    const snap = await getDocs(
      query(collection(db, 'courses', courseId, 'lessons'), limit(200))
    );
    return snap.docs
      .map((d) => d.data() as CourseLesson)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCourseLessonAdmin(
  lessonData: CourseLesson
): Promise<CourseLesson> {
  const id = (lessonData.id || generateDocId('les')).replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const path = `courses/${lessonData.courseId}/lessons/${id}`;
  const clean: CourseLesson = {
    id,
    courseId: lessonData.courseId,
    moduleId: lessonData.moduleId,
    orderIndex: Math.max(0, Math.min(1000, Math.round(lessonData.orderIndex))),
    title: lessonData.title.trim().slice(0, 200),
    summary: lessonData.summary.trim().slice(0, 500),
    lessonType: lessonData.lessonType,
    content: lessonData.content.trim().slice(0, 15000),
    videoUrl: sanitizeHttpsUrl(lessonData.videoUrl),
    resourceUrl: sanitizeHttpsUrl(lessonData.resourceUrl),
    resourceLabel: (lessonData.resourceLabel || '').trim().slice(0, 120),
    durationLabel: (lessonData.durationLabel || '').trim().slice(0, 60),
    published: lessonData.published,
  };

  try {
    await setDoc(doc(db, 'courses', clean.courseId, 'lessons', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCourseLessonAdmin(
  courseId: string,
  lessonId: string
): Promise<void> {
  const path = `courses/${courseId}/lessons/${lessonId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId, 'lessons', lessonId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllPortfolioAdmin(): Promise<PortfolioProject[]> {
  const path = 'portfolioProjects';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as PortfolioProject);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePortfolioAdmin(
  project: PortfolioProject
): Promise<PortfolioProject> {
  const id = (project.id || generateDocId('prj')).replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const slug = slugify(project.slug || project.title);
  const path = `portfolioProjects/${id}`;
  const clean: PortfolioProject = {
    ...project,
    id,
    slug,
    title: project.title.trim().slice(0, 160),
    summary: project.summary.trim().slice(0, 500),
    problem: project.problem.trim().slice(0, 2000),
    solution: project.solution.trim().slice(0, 2000),
    technologies: project.technologies
      .map((t) => t.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 20),
    outcomeNote: project.outcomeNote.trim().slice(0, 500),
  };

  try {
    await setDoc(doc(db, 'portfolioProjects', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePortfolioAdmin(projectId: string): Promise<void> {
  const path = `portfolioProjects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'portfolioProjects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllUpdatesAdmin(): Promise<UpdatePost[]> {
  const path = 'updates';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as UpdatePost);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUpdateAdmin(post: UpdatePost): Promise<UpdatePost> {
  const id = (post.id || generateDocId('upd')).replace(/[^a-zA-Z0-9_-]/g, '');
  const slug = slugify(post.slug || post.title);
  const path = `updates/${id}`;
  const clean: UpdatePost = {
    ...post,
    id,
    slug,
    title: post.title.trim().slice(0, 200),
    summary: post.summary.trim().slice(0, 500),
    body: post.body
      .map((p) => p.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 30),
    publishDate: post.publishDate.trim().slice(0, 64),
  };

  try {
    await setDoc(doc(db, 'updates', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUpdateAdmin(updateId: string): Promise<void> {
  const path = `updates/${updateId}`;
  try {
    await deleteDoc(doc(db, 'updates', updateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(150)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserStatusAdmin(
  uid: string,
  status: AccountStatus
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicSiteSettings(): Promise<SiteSettingsRecord | null> {
  const path = 'siteSettings/public';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'public'));
    return snap.exists() ? (snap.data() as SiteSettingsRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSettingsAdmin(settings: {
  tagline: string;
  phoneDisplay: string;
  whatsappHref: string;
  location: string;
}): Promise<void> {
  const path = 'siteSettings/public';
  try {
    await setDoc(doc(db, 'siteSettings', 'public'), {
      visibility: 'public',
      tagline: settings.tagline.trim().slice(0, 200),
      phoneDisplay: settings.phoneDisplay.trim().slice(0, 32),
      whatsappHref: settings.whatsappHref.trim().slice(0, 200),
      location: settings.location.trim().slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedInitialContentToFirestore(): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;

  for (const service of SERVICES) {
    batch.set(doc(db, 'services', service.id), {
      ...service,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const course of COURSES) {
    batch.set(doc(db, 'courses', course.id), {
      ...course,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const project of PORTFOLIO_PROJECTS) {
    batch.set(doc(db, 'portfolioProjects', project.id), {
      ...project,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const update of UPDATES) {
    batch.set(doc(db, 'updates', update.id), {
      ...update,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  batch.set(doc(db, 'siteSettings', 'public'), {
    visibility: 'public',
    tagline: BRAND_INFO.tagline,
    phoneDisplay: BRAND_INFO.phoneDisplay,
    whatsappHref: BRAND_INFO.whatsappHref,
    location: BRAND_INFO.location,
    seededAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  count += 1;

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_public_content');
  }
}

export async function seedStarterLmsCurriculum(): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;

  for (const course of COURSES) {
    batch.set(doc(db, 'courses', course.id), {
      ...course,
      updatedAt: serverTimestamp(),
    });
    count += 1;

    const moduleId = `mod_01_${course.id}`;
    batch.set(doc(db, 'courses', course.id, 'modules', moduleId), {
      id: moduleId,
      courseId: course.id,
      orderIndex: 1,
      title: `Module 1: ${course.title} Foundations`,
      description: `Core orientation and foundational concepts for ${course.title}, editable by QuettaSoft instructors.`,
      published: true,
      updatedAt: serverTimestamp(),
    });
    count += 1;

    const lesson1Id = `les_01_${course.id}`;
    batch.set(doc(db, 'courses', course.id, 'lessons', lesson1Id), {
      id: lesson1Id,
      courseId: course.id,
      moduleId,
      orderIndex: 1,
      title: `Lesson 1.1: Course Orientation & Learning Focus`,
      summary: `An overview of how ${course.title} is structured and what key skills you will practice first.`,
      lessonType: 'text',
      content: [
        `Welcome to ${course.title} at QuettaSoft.`,
        '',
        course.overview,
        '',
        'Key Topics in This Track:',
        ...course.learningFocus.map((topic, idx) => `${idx + 1}. ${topic}`),
        '',
        'Next Steps:',
        'Mark this orientation lesson complete once reviewed. Additional modules, video walkthroughs, and downloadable handouts are managed directly by QuettaSoft administrators.',
      ].join('\n'),
      videoUrl: '',
      resourceUrl: '',
      resourceLabel: '',
      durationLabel: 'Orientation',
      published: true,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_lms_curriculum');
  }
}
