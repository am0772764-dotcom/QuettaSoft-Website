export type ServiceSlug = string;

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
  iconName?: string;
  startingPrice?: string;
  accentColor: 'electric' | 'cyan' | 'violet' | 'teal' | 'navy';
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
  | 'Website'
  | 'App'
  | 'E-Commerce'
  | 'Web Development'
  | 'AI Automation'
  | 'Education Systems'
  | 'Database Engineering';

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  badgeType: 'Concept / Demo' | 'Concept Demo' | 'Verified Deployment';
  summary: string;
  problem: string;
  solution: string;
  technologies: string[];
  outcomeNote: string;
  clientName?: string;
  imagePreset?: string;
  featured: boolean;
  published: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  priceLabel: string;
  billingNote?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  popular: boolean;
  orderIndex: number;
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  businessName: string;
  quote: string;
  rating: number;
  initials: string;
  orderIndex: number;
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  orderIndex: number;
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

export interface AdminRecord {
  uid: string;
  email: string;
  grantedBy: string;
  createdAt?: unknown;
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
  budget?: string;
  message: string;
  consent: boolean;
  status: InquiryStatus;
  adminNotes?: string;
  submittedByUid?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProjectRequestStatus =
  | 'pending'
  | 'in_review'
  | 'approved'
  | 'completed';

export interface ProjectRequestRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  projectType: string;
  budget: string;
  message: string;
  status: ProjectRequestStatus;
  sheetSyncedAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettingsRecord {
  visibility: 'public';
  tagline: string;
  phoneDisplay: string;
  whatsappHref: string;
  location: string;
  email?: string;
  officeTimings?: string;
  heroBadge?: string;
  heroHeadline?: string;
  heroSubtext?: string;
  statsProjects?: string;
  statsClients?: string;
  statsYears?: string;
  statsSupport?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  seededAt?: unknown;
  updatedAt?: unknown;
}
