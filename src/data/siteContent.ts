import type {
  CourseItem,
  PortfolioProject,
  ServiceItem,
  UpdatePost,
} from '../types/content';

export const BRAND_INFO = {
  name: 'QuettaSoft',
  descriptor: 'AI Enabled',
  tagline: 'Empowering Businesses. Enabling Futures.',
  logoSubline: 'Your Partner in Smart Solutions',
  location: 'Quetta, Balochistan, Pakistan',
  operatingModel: 'Digital-first operations (no physical office)',
  phoneDisplay: '+92 319 2288680',
  phoneLocal: '03192288680',
  phoneHref: 'tel:+923192288680',
  whatsappHref: 'https://wa.me/923192288680',
  language: 'English',
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'srv-web',
    slug: 'website-development',
    index: '01',
    title: 'Website Development',
    shortSummary:
      'Responsive business websites, web portals, and tailored digital storefronts built for speed, clarity, and mobile usability.',
    detailedDescription:
      'We design and engineer custom websites for local businesses, clinics, restaurants, service providers, and growing startups in Quetta and beyond. Every site is structured around clear customer journeys, fast mobile loading, clean search metadata, and direct WhatsApp or inquiry conversion.',
    deliverables: [
      'Custom responsive UI engineered for mobile, tablet, and desktop viewports',
      'Clear service pages, inquiry forms, and direct WhatsApp integration',
      'Clean semantic markup and foundational SEO metadata structure',
      'Maintainable codebase ready for future content or portal expansion',
    ],
    idealClients: [
      'Small and medium businesses establishing a credible online presence',
      'Clinics, pharmacies, and service providers seeking direct client enquiries',
      'Restaurants, retail shops, and startups launching new offerings',
    ],
    benefits: [
      'Built to load reliably across mobile connections',
      'Designed around genuine customer actions rather than generic templates',
      'Direct path to future database-backed dashboards or portals',
    ],
    accentColor: 'electric',
    published: true,
  },
  {
    id: 'srv-ai',
    slug: 'ai-integration-automation',
    index: '02',
    title: 'AI Integration & AI Automation',
    shortSummary:
      'Practical AI workflows and automated business processes that reduce repetitive manual work without overcomplicating operations.',
    detailedDescription:
      'QuettaSoft helps organizations adopt practical, reliable AI capabilities tailored to real daily workflows. Rather than adding superficial hype, we focus on structured document processing, automated inquiry routing, smart internal assistants grounded in approved business data, and repeatable operational automations.',
    deliverables: [
      'Workflow audit to identify high-friction manual tasks worth automating',
      'Server-side AI API integrations with strict input validation and data protection',
      'Automated intake, summarization, and notification pipelines',
      'Staff-friendly interfaces with human review checkpoints',
    ],
    idealClients: [
      'Growing teams handling repetitive inquiry triage or document entry',
      'Educational institutions and offices modernizing manual record handling',
      'Organizations seeking grounded, privacy-conscious AI integration',
    ],
    benefits: [
      'Reduces repetitive administrative tasks while keeping human oversight',
      'Keeps API keys and sensitive records protected on server-side boundaries',
      'Built with measurable operational clarity and clear fallback paths',
    ],
    accentColor: 'cyan',
    published: true,
  },
  {
    id: 'srv-school',
    slug: 'school-college-management-system',
    index: '03',
    title: 'School & College Management System',
    shortSummary:
      'Tailored education administration systems covering admissions, student records, attendance, and institutional reporting.',
    detailedDescription:
      'Built specifically for schools, academies, and colleges looking to move beyond fragmented spreadsheets and paper registers. We scope and customize administrative portals around each institution’s exact academic workflow, role structure, and reporting needs.',
    deliverables: [
      'Role-separated portals for administration, staff, and student records',
      'Structured student admission, class roster, and attendance tracking workflows',
      'Configurable fee record tracking and announcement distribution',
      'Clean, printable summaries and secure cloud data backups',
    ],
    idealClients: [
      'Private schools and coaching academies organizing student records',
      'Colleges seeking centralized admissions and academic administration',
      'Training institutes needing unified course and student tracking',
    ],
    benefits: [
      'Scoped to match your real institutional rules rather than rigid off-the-shelf bloat',
      'Role-based access controls to keep student records private',
      'Clear training and onboarding support for administrative staff',
    ],
    accentColor: 'violet',
    published: true,
  },
  {
    id: 'srv-db',
    slug: 'database-management',
    index: '04',
    title: 'Database Management',
    shortSummary:
      'Reliable database architecture, data organization, migration, and access control engineering for growing organizations.',
    detailedDescription:
      'Clean data architecture prevents costly operational errors as a business scales. QuettaSoft designs normalized schemas, cleans fragmented spreadsheets into structured databases, configures strict access rules, and establishes dependable backup and maintenance workflows.',
    deliverables: [
      'Structured schema design for customer, inventory, or academic records',
      'Migration from spreadsheets or legacy files into organized databases',
      'Role-based access policies and validation rules to protect sensitive data',
      'Query optimization and ongoing maintenance planning',
    ],
    idealClients: [
      'Businesses outgrowing disconnected spreadsheets and manual files',
      'Institutions requiring clean, auditable record structures',
      'Teams preparing existing data for web portals or analytics',
    ],
    benefits: [
      'Eliminates duplicate records and inconsistent manual formatting',
      'Protects private user and operational records by default',
      'Creates a clean foundation for future web, mobile, or AI tools',
    ],
    accentColor: 'electric',
    published: true,
  },
];

export const COURSES: CourseItem[] = [
  {
    id: 'crs-web-dev',
    slug: 'web-development',
    title: 'Web Development',
    category: 'Web Development',
    shortDescription:
      'Learn how modern, responsive websites are structured, styled, and published using semantic HTML, CSS, and core JavaScript.',
    overview:
      'Designed for learners starting their path in web engineering. This course focuses on building clean, accessible, mobile-friendly interfaces from the ground up with practical hands-on exercises.',
    level: 'Beginner',
    duration: null,
    fee: null,
    prerequisites: null,
    learningFocus: [
      'Semantic HTML document structure and accessible page layouts',
      'Modern responsive styling with CSS Flexbox, Grid, and Tailwind concepts',
      'Core JavaScript fundamentals and interactive DOM handling',
      'Publishing structured multi-page web projects cleanly',
    ],
    syllabusNote:
      'Detailed module breakdown, duration, and batch fee will be published by the QuettaSoft administration team.',
    featured: true,
    published: true,
    isPlaceholder: true,
  },
  {
    id: 'crs-python',
    slug: 'python-programming',
    title: 'Python Programming',
    category: 'Python Programming',
    shortDescription:
      'Build strong programming foundations in Python—covering syntax, problem solving, data structures, and practical scripting.',
    overview:
      'A structured introduction to Python programming tailored for students, beginners, and aspiring software or AI practitioners who want clear, practical coding fluency.',
    level: 'Beginner',
    duration: null,
    fee: null,
    prerequisites: null,
    learningFocus: [
      'Variables, control flow, functions, and modular Python code',
      'Working with lists, dictionaries, sets, and file operations',
      'Debugging practices and structured problem-solving habits',
      'Introductory automation scripts and real-world data handling',
    ],
    syllabusNote:
      'Detailed module breakdown, duration, and batch fee will be published by the QuettaSoft administration team.',
    featured: true,
    published: true,
    isPlaceholder: true,
  },
  {
    id: 'crs-fullstack',
    slug: 'full-stack-development',
    title: 'Full Stack Development',
    category: 'Full Stack Development',
    shortDescription:
      'Connect modern frontend interfaces with backend APIs, authentication, and persistent cloud databases in real applications.',
    overview:
      'An end-to-end engineering track covering client-side application architecture, server-side endpoints, database modeling, and secure deployment workflows.',
    level: 'Intermediate',
    duration: null,
    fee: null,
    prerequisites: null,
    learningFocus: [
      'Component-driven frontend development with React and TypeScript',
      'Designing RESTful backend routes and server-side validation',
      'Database modeling, authentication flows, and role-based access',
      'Application security fundamentals and production deployment workflows',
    ],
    syllabusNote:
      'Detailed module breakdown, duration, and batch fee will be published by the QuettaSoft administration team.',
    featured: true,
    published: true,
    isPlaceholder: true,
  },
  {
    id: 'crs-fundamentals',
    slug: 'computer-fundamentals',
    title: 'Computer Fundamentals',
    category: 'Computer Fundamentals',
    shortDescription:
      'Essential digital literacy covering operating systems, file organization, internet safety, and everyday computing confidence.',
    overview:
      'A welcoming foundation track for beginners and students building confidence with computers, digital workflows, cloud collaboration, and safe online practices.',
    level: 'Foundation',
    duration: null,
    fee: null,
    prerequisites: null,
    learningFocus: [
      'Hardware and operating system essentials for daily productivity',
      'Structured file management, backups, and cloud storage basics',
      'Professional email, browser workflows, and online research skills',
      'Cyber hygiene, password safety, and avoiding common online scams',
    ],
    syllabusNote:
      'Detailed module breakdown, duration, and batch fee will be published by the QuettaSoft administration team.',
    featured: false,
    published: true,
    isPlaceholder: true,
  },
  {
    id: 'crs-msoffice',
    slug: 'ms-office',
    title: 'MS Office',
    category: 'MS Office',
    shortDescription:
      'Practical workplace training across Word, Excel, and PowerPoint for office administration, reporting, and presentations.',
    overview:
      'Focused on real office tasks used by businesses, schools, and administrative teams—from clean document formatting to spreadsheet formulas and structured slide decks.',
    level: 'Foundation',
    duration: null,
    fee: null,
    prerequisites: null,
    learningFocus: [
      'Microsoft Word: structured reports, letters, templates, and formatting',
      'Microsoft Excel: formulas, tables, filtering, and practical data sheets',
      'Microsoft PowerPoint: clear, organized business and academic presentations',
      'Document sharing, PDF export, and everyday administrative efficiency',
    ],
    syllabusNote:
      'Detailed module breakdown, duration, and batch fee will be published by the QuettaSoft administration team.',
    featured: false,
    published: true,
    isPlaceholder: true,
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'prj-edu-portal',
    slug: 'academic-operations-portal-concept',
    title: 'Institutional Academic & Student Portal',
    category: 'Education Systems',
    badgeType: 'Concept Demo',
    summary:
      'Concept architecture demonstrating unified student admissions, attendance summaries, and role-separated faculty administration.',
    problem:
      'Local schools and academies frequently manage admissions, attendance registers, and fee tracking across disconnected paper folders and spreadsheets, making daily reporting slow and error-prone.',
    solution:
      'This concept blueprint structures separate portals for school administrators, teachers, and students with validated data entry, clean attendance views, and centralized announcement publishing.',
    technologies: ['React', 'TypeScript', 'Role-Based Access', 'Cloud Database'],
    outcomeNote:
      'Editable Concept Demo — live client deployments and verified case studies will replace sample concepts once added by an administrator.',
    featured: true,
    published: true,
  },
  {
    id: 'prj-ai-triage',
    slug: 'automated-enquiry-routing-concept',
    title: 'AI-Assisted Business Enquiry Triage',
    category: 'AI Automation',
    badgeType: 'Concept Demo',
    summary:
      'Concept workflow showing how incoming customer requests can be categorized, summarized, and routed to the right team automatically.',
    problem:
      'Growing service providers receive enquiries across web forms and messaging channels without structured categorization, leading to delayed follow-ups.',
    solution:
      'A server-side workflow validates submissions, classifies inquiry intent using grounded prompt rules, and stores structured summaries for quick team review.',
    technologies: ['Server-Side AI API', 'Input Validation', 'Structured Storage'],
    outcomeNote:
      'Editable Concept Demo — intended as a functional reference for QuettaSoft AI Integration engagements.',
    featured: true,
    published: true,
  },
  {
    id: 'prj-sme-web',
    slug: 'modern-sme-service-storefront-concept',
    title: 'Responsive Local Business Web Platform',
    category: 'Web Development',
    badgeType: 'Concept Demo',
    summary:
      'Concept layout for regional service businesses needing fast mobile browsing, clear service breakdowns, and instant WhatsApp conversion.',
    problem:
      'Many local businesses rely solely on social media posts that are hard to search, lack structured service details, and fail to guide new visitors toward an enquiry.',
    solution:
      'A mobile-first web architecture presenting services clearly, highlighting trust signals without clutter, and connecting directly to WhatsApp and structured quote forms.',
    technologies: ['Responsive UI', 'Tailwind CSS', 'SEO Metadata', 'WhatsApp Flow'],
    outcomeNote:
      'Editable Concept Demo — placeholder showcase entry pending published client engagements.',
    featured: true,
    published: true,
  },
  {
    id: 'prj-db-migration',
    slug: 'structured-inventory-database-concept',
    title: 'Centralized Operations Database Schema',
    category: 'Database Engineering',
    badgeType: 'Concept Demo',
    summary:
      'Concept data model demonstrating normalized tables, strict access rules, and clean migration from legacy spreadsheets.',
    problem:
      'Multi-sheet spreadsheets accumulate duplicate entries, broken formulas, and unrestricted access risks as staff teams grow.',
    solution:
      'A normalized relational/document schema enforcing validation constraints, audit timestamps, and role-scoped visibility for administrative versus operational staff.',
    technologies: ['Schema Design', 'Security Rules', 'Data Migration'],
    outcomeNote:
      'Editable Concept Demo — demonstrates QuettaSoft database architecture standards.',
    featured: false,
    published: true,
  },
];

export const UPDATES: UpdatePost[] = [
  {
    id: 'upd-launch',
    slug: 'quettasoft-digital-platform-phase-1-launch',
    title: 'QuettaSoft Digital Platform Foundation Released',
    summary:
      'Introducing our new AI-enabled web presence showcasing core IT services, technology course tracks, and direct WhatsApp consultation.',
    body: [
      'QuettaSoft has launched Phase 1 of its public web platform, designed to serve businesses, educational institutions, and technology learners across Quetta and Pakistan.',
      'Visitors can now explore our four core service areas—Website Development, AI Integration & AI Automation, School & College Management Systems, and Database Management—as well as preview our five initial training tracks.',
      'In the upcoming build phases, we will connect Firebase Authentication, Cloud Firestore, the Student Learning Portal, and the protected Admin Dashboard for live course enrolments and real-time updates.',
    ],
    category: 'Company News',
    publishDate: 'December 6, 2026',
    pinned: true,
    published: true,
    isSample: true,
  },
  {
    id: 'upd-courses',
    slug: 'initial-course-catalogue-preview-open',
    title: 'Initial Five Technology Course Tracks Published for Preview',
    summary:
      'Explore Web Development, Python Programming, Full Stack Development, Computer Fundamentals, and MS Office.',
    body: [
      'Our initial five course tracks are now listed in the Courses catalogue so prospective students can review learning focus areas ahead of batch announcements.',
      'Exact batch timings, duration, and fee details are intentionally kept open until finalized by the administration team. You can request current batch information directly through our Contact page or WhatsApp.',
    ],
    category: 'New Courses',
    publishDate: 'December 6, 2026',
    pinned: false,
    published: true,
    isSample: true,
  },
  {
    id: 'upd-services',
    slug: 'tailored-school-management-and-ai-workflows',
    title: 'Custom School Systems & Practical AI Workflows for Local Organizations',
    summary:
      'Digital-first software consulting tailored for schools, clinics, SMEs, and startups in Quetta.',
    body: [
      'Organizations ready to streamline admissions, organize fragmented databases, or introduce practical AI automation can now submit a structured service enquiry online or reach us directly on WhatsApp at +92 319 2288680.',
      'Every project begins with a focused requirements conversation so solutions match your real budget, staff comfort level, and operational goals.',
    ],
    category: 'Service Updates',
    publishDate: 'December 5, 2026',
    pinned: false,
    published: true,
    isSample: true,
  },
];

export const VALUE_PILLARS = [
  {
    index: '01',
    title: 'Tailored to Real Operations',
    description:
      'We scope websites, institutional systems, and databases around how your business or school actually operates instead of forcing rigid templates.',
  },
  {
    index: '02',
    title: 'Practical AI Enablement',
    description:
      'AI features are integrated where they genuinely save time and improve clarity—never as empty buzzwords or fragile gimmicks.',
  },
  {
    index: '03',
    title: 'Transparent Communication',
    description:
      'Direct collaboration over WhatsApp and structured updates at every milestone, with plain-language explanations and honest timelines.',
  },
  {
    index: '04',
    title: 'Skills & Support Together',
    description:
      'Alongside building client software, we train students and teams in practical technology skills that create lasting local capability.',
  },
];

export const AUDIENCE_GROUPS = [
  {
    title: 'SMEs & Local Businesses',
    detail: 'Shops, clinics, restaurants, and service providers building credibility and capturing enquiries online.',
  },
  {
    title: 'Schools & Colleges',
    detail: 'Educational institutions organizing student records, admissions, attendance, and administration.',
  },
  {
    title: 'Startups & Organizations',
    detail: 'Growing teams adopting custom web platforms, structured databases, and practical AI automation.',
  },
  {
    title: 'Students & Career Starters',
    detail: 'Beginners and learners building real, job-relevant skills across programming, web, and office tools.',
  },
];
