export type ServiceSlug =
  | 'website-development'
  | 'ai-integration-automation'
  | 'school-college-management-system'
  | 'database-management';

export interface ServiceItem {
  id: string;
  slug: ServiceSlug;
  index: string;
  title: string;
  shortSummary: string;
  detailedDescription: string;
  deliverables: string[];
  idealClients: string[];
  benefits: string[];
  accentColor: 'electric' | 'cyan' | 'violet';
  published: boolean;
}

export type CourseCategory =
  | 'Web Development'
  | 'Python Programming'
  | 'Full Stack Development'
  | 'Computer Fundamentals'
  | 'MS Office';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Foundation';

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  category: CourseCategory;
  shortDescription: string;
  overview: string;
  level: CourseLevel;
  duration: string | null;
  fee: string | null;
  prerequisites: string | null;
  learningFocus: string[];
  syllabusNote: string;
  featured: boolean;
  published: boolean;
  isPlaceholder: boolean;
}

export interface CourseModule {
  id: string;
  courseId: string;
  orderIndex: number;
  title: string;
  description: string;
  published: boolean;
  updatedAt?: unknown;
}

export type LessonType = 'text' | 'video' | 'resource';

export interface CourseLesson {
  id: string;
  courseId: string;
  moduleId: string;
  orderIndex: number;
  title: string;
  summary: string;
  lessonType: LessonType;
  content: string;
  videoUrl?: string;
  resourceUrl?: string;
  resourceLabel?: string;
  durationLabel?: string;
  published: boolean;
  updatedAt?: unknown;
}

export type EnrollmentStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type PaymentStatus = 'not_required' | 'pending' | 'verified' | 'waived';

export interface EnrollmentRecord {
  id: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  note?: string;
  status: EnrollmentStatus;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  adminRemarks?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonProgressRecord {
  id: string;
  studentUid: string;
  courseId: string;
  moduleId: string;
  lessonId: string;
  completed: boolean;
  completedAt?: unknown;
  updatedAt?: unknown;
}

export type PortfolioCategory =
  | 'Web Development'
  | 'AI Automation'
  | 'Education Systems'
  | 'Database Engineering';

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  badgeType: 'Concept Demo' | 'Verified Deployment';
  summary: string;
  problem: string;
  solution: string;
  technologies: string[];
  outcomeNote: string;
  featured: boolean;
  published: boolean;
}

export type UpdateCategory =
  | 'Company News'
  | 'New Courses'
  | 'Course Announcements'
  | 'Service Updates'
  | 'General Announcements';

export interface UpdatePost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string[];
  category: UpdateCategory;
  publishDate: string;
  pinned: boolean;
  published: boolean;
  isSample: boolean;
}

export type UserRole = 'student' | 'admin';
export type AccountStatus = 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  organization?: string;
  role: UserRole;
  status: AccountStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type InquiryStatus = 'new' | 'in_progress' | 'responded' | 'closed';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  inquiryType: 'Business Service' | 'Course Enquiry' | 'General';
  interest?: string;
  message: string;
  consent: boolean;
  status: InquiryStatus;
  adminNotes?: string;
  submittedByUid?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettingsRecord {
  visibility: 'public';
  tagline: string;
  phoneDisplay: string;
  whatsappHref: string;
  location: string;
  seededAt?: unknown;
  updatedAt?: unknown;
}
