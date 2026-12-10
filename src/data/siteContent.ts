import type {
  CourseItem,
  FaqItem,
  PortfolioProject,
  PricingPlan,
  ServiceItem,
  TestimonialItem,
  UpdatePost,
} from '../types/content';

export const BRAND_INFO = {
  name: 'QuettaSoft',
  descriptor: 'Software Startup',
  tagline:
    'We are QuettaSoft - A new startup building beautiful websites, apps & software for local businesses at honest prices.',
  logoSubline: 'New Startup from Quetta',
  location: 'Quetta, Balochistan, Pakistan',
  operatingModel: 'Fresh startup software studio in Quetta, Balochistan',
  phoneDisplay: '+92 319 2288680',
  phoneLocal: '0319 2288680',
  phoneHref: 'tel:+923192288680',
  whatsappHref: 'https://wa.me/923192288680',
  email: 'am0772764@gmail.com',
  responseTime: 'We reply within 1 hour',
  officeTimings: 'Mon – Sat · Reply Within 1 Hour',
  heroBadge: 'New Startup from Quetta - Now Accepting First Clients',
  heroHeadline: 'Fresh Ideas. Powerful Software. Built in Quetta.',
  heroSubtext:
    'We are QuettaSoft - A new startup building beautiful websites, apps & software for local businesses at honest prices.',
  statsProjects: '100%',
  statsClients: '100%',
  statsYears: '24/7',
  statsSupport: '1 Hr',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  linkedinUrl: 'https://linkedin.com',
  language: 'English',
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'srv-web',
    slug: 'web-development',
    index: '01',
    title: 'Web Development',
    startingPrice: 'Starting from Rs 15,000',
    shortSummary:
      'Clean, mobile-friendly websites and landing pages engineered with modern React & TypeScript for local businesses.',
    detailedDescription:
      'As an energetic Quetta startup, we build fast, responsive websites designed to help local shops, clinics, startups, and institutions earn online trust without bloated agency prices.',
    deliverables: [
      'Mobile, tablet, and desktop responsive design',
      'Clean search-friendly markup and fast page load speeds',
      'Direct WhatsApp & quote form integration to your inbox',
      '2-day visual preview before final engineering',
    ],
    idealClients: [
      'Local businesses in Quetta building their first website',
      'Clinics, schools, and service brands needing online credibility',
      'Founders launching new startup landing pages',
    ],
    benefits: [
      'Direct collaboration with the developer—zero middlemen',
      'Honest startup pricing with clear deliverables',
      '1 month complimentary post-launch support',
    ],
    iconName: 'globe',
    accentColor: 'teal',
    published: true,
  },
  {
    id: 'srv-mobile',
    slug: 'mobile-app-development',
    index: '02',
    title: 'Mobile App Development',
    startingPrice: 'Starting from Rs 15,000',
    shortSummary:
      'Smooth Android and iOS mobile apps built with modern cross-platform architecture, Firebase auth, and live cloud sync.',
    detailedDescription:
      'Whether you need a customer booking app, fitness companion, or internal operations app, we design and build clean mobile applications backed by Firebase.',
    deliverables: [
      'Interactive UI prototype and screen flow preview',
      'Cross-platform Android & iOS mobile codebase',
      'User login, notifications, and live cloud database sync',
      'Release readiness support and 1 month post-launch care',
    ],
    idealClients: [
      'Local entrepreneurs testing fresh mobile app ideas',
      'Clinics, gyms, and booking services',
      'Businesses replacing manual phone bookings with an app',
    ],
    benefits: [
      'Fast MVP build tailored to real user feedback',
      'Single efficient codebase to save startup budget',
      'Direct WhatsApp & email check-ins at every milestone',
    ],
    iconName: 'smartphone',
    accentColor: 'navy',
    published: true,
  },
  {
    id: 'srv-uiux',
    slug: 'ui-ux-design',
    index: '03',
    title: 'UI/UX Design',
    startingPrice: 'Starting from Rs 15,000',
    shortSummary:
      'Modern, clutter-free user interfaces and interactive prototypes delivered in 2 days so you see your product before coding starts.',
    detailedDescription:
      'We focus on clarity, clean typography, and smooth navigation. Before a single production feature ships, you review interactive screens and refine every detail directly with our designer.',
    deliverables: [
      'Interactive design preview ready within 2 days',
      'Clean color system, typography, and component library',
      'Mobile-first user flow wireframes',
      'Developer-ready assets and responsive specs',
    ],
    idealClients: [
      'Businesses refreshing dated websites or portals',
      'Founders pitching software prototypes to partners',
      'Teams wanting crisp modern user experiences',
    ],
    benefits: [
      'See exactly how your site or app will look early',
      'Higher visitor engagement on mobile screens',
      'Zero guesswork before development',
    ],
    iconName: 'palette',
    accentColor: 'teal',
    published: true,
  },
  {
    id: 'srv-ecommerce',
    slug: 'e-commerce-store',
    index: '04',
    title: 'E-Commerce Store',
    startingPrice: 'Starting from Rs 15,000',
    shortSummary:
      'Complete online shops with product catalogues, shopping cart, Cash on Delivery flow, and easy order management.',
    detailedDescription:
      'Sell products online across Quetta and Pakistan with a fast mobile storefront. Includes clean category browsing, variant selection, Cash on Delivery checkout, and order tracking.',
    deliverables: [
      'Product catalogue with categories, search, and filters',
      'Quick shopping cart and Cash on Delivery checkout',
      'Direct WhatsApp order notification alerts',
      'Easy dashboard to add or update products anytime',
    ],
    idealClients: [
      'Clothing boutiques, crafts, and retail stores',
      'Local food, electronics, and specialty sellers',
      'Instagram & WhatsApp sellers upgrading to a real store',
    ],
    benefits: [
      'Customers browse and order smoothly 24/7',
      'Eliminate manual DM order mix-ups',
      'Fast mobile experience built for Pakistani shoppers',
    ],
    iconName: 'shopping-bag',
    accentColor: 'navy',
    published: true,
  },
  {
    id: 'srv-custom',
    slug: 'business-software',
    index: '05',
    title: 'Business Software',
    startingPrice: 'Starting from Rs 15,000',
    shortSummary:
      'Tailored portals for schools, clinics, billing, attendance, and inventory—with optional Google Sheets & Firebase sync.',
    detailedDescription:
      'Replace paper registers and scattered files with custom web software designed around your exact workflow, complete with user roles, clean reports, and Google Sheets export.',
    deliverables: [
      'Custom dashboards, roles, and record search',
      'School, clinic, gym, or inventory workflow modules',
      'Real-time Firebase Cloud database + Google Sheets export',
      'Staff walkthrough and 1 month free support',
    ],
    idealClients: [
      'Schools, academies, and tuition centers',
      'Clinics, labs, gyms, and local service offices',
      'Small wholesalers tracking stock and invoices',
    ],
    benefits: [
      'Built strictly around how your staff works',
      'Access records securely from laptop or phone',
      'Export reports cleanly to Google Sheets anytime',
    ],
    iconName: 'cpu',
    accentColor: 'teal',
    published: true,
  },
  {
    id: 'srv-branding',
    slug: 'logo-and-branding',
    index: '06',
    title: 'Logo & Branding',
    startingPrice: 'Starting from Rs 15,000',
    shortSummary:
      'Distinctive brand logos, color palettes, typography systems, and social launch kits that give new businesses an unmistakable look.',
    detailedDescription:
      'Stand out cleanly in a crowded market. We craft memorable brand marks, color systems, and digital launch assets tailored for growing local companies and startups.',
    deliverables: [
      'Custom vector logo concepts and final SVG/PNG files',
      'Brand color palette and font pairing guide',
      'Social profile covers and digital business card kit',
      'Clean brand usage specs for print and web',
    ],
    idealClients: [
      'New startups launching in Quetta & Pakistan',
      'Local shops and restaurants refreshing their identity',
      'Companies preparing for a website or app launch',
    ],
    benefits: [
      'Instant credibility across web, social, and print',
      'Cohesive look matched seamlessly to your website',
      'Original vector artwork—zero generic templates',
    ],
    iconName: 'trending-up',
    accentColor: 'navy',
    published: true,
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'prj-restaurant-demo',
    slug: 'restaurant-website-demo',
    title: 'Restaurant Website Demo',
    category: 'Website',
    badgeType: 'Concept / Demo',
    summary:
      'Interactive restaurant showcase demo featuring live digital menu categories, table reservation form, and instant WhatsApp ordering.',
    problem:
      'Local restaurants often rely solely on PDF menus over social media, making mobile browsing slow and table bookings manual.',
    solution:
      'Concept build demonstrating a warm, appetite-first menu grid, mobile reservation form, and one-tap WhatsApp delivery checkout.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'WhatsApp Flow'],
    outcomeNote: 'Concept / Demo showcasing what we can build for local dining brands in under 7 days.',
    clientName: 'Concept / Demo',
    imagePreset: 'corporate-web',
    featured: true,
    published: true,
  },
  {
    id: 'prj-boutique-demo',
    slug: 'boutique-ecommerce-demo',
    title: 'Boutique E-Commerce Demo',
    category: 'E-Commerce',
    badgeType: 'Concept / Demo',
    summary:
      'Modern online clothing & craft store concept with size/color filters, slide-out cart drawer, and Cash on Delivery checkout.',
    problem:
      'Growing boutiques lose orders when customers must wait for manual replies to check sizes, prices, and delivery charges.',
    solution:
      'Concept storefront built to organize collections, show instant stock variants, and capture Cash on Delivery orders seamlessly.',
    technologies: ['React', 'Cart State', 'Firestore Ready', 'COD Flow'],
    outcomeNote: 'Concept / Demo crafted for Quetta fashion, handicraft, and retail stores.',
    clientName: 'Concept / Demo',
    imagePreset: 'ecommerce-retail',
    featured: true,
    published: true,
  },
  {
    id: 'prj-school-demo',
    slug: 'school-management-system-demo',
    title: 'School Management System Demo',
    category: 'Website',
    badgeType: 'Concept / Demo',
    summary:
      'Web portal concept for schools and academies covering student admissions, attendance logs, fee tracking, and Google Sheets export.',
    problem:
      'Paper registers and disconnected spreadsheets make parent updates, fee reminders, and term reports time-consuming.',
    solution:
      'Concept web portal demonstrating clean student directories, attendance summaries, and one-click spreadsheet reporting.',
    technologies: ['React', 'Firebase Auth', 'Firestore', 'Google Sheets API'],
    outcomeNote: 'Concept / Demo ready to customize for Quetta schools, colleges, and academies.',
    clientName: 'Concept / Demo',
    imagePreset: 'saas-erp',
    featured: true,
    published: true,
  },
  {
    id: 'prj-hospital-concept',
    slug: 'hospital-app-concept',
    title: 'Hospital App Concept',
    category: 'App',
    badgeType: 'Concept / Demo',
    summary:
      'Patient-friendly clinic & hospital mobile app concept with doctor schedules, token booking, and digital prescription notes.',
    problem:
      'Crowded waiting rooms and unclear doctor availability frustrate both patients and clinic reception desks.',
    solution:
      'Concept app interface offering department search, real-time token slot selection, and automated WhatsApp appointment reminders.',
    technologies: ['Mobile UI/UX', 'React Native', 'Cloud Sync', 'Booking Flow'],
    outcomeNote: 'Concept / Demo showing how modern clinics can simplify patient appointments.',
    clientName: 'Concept / Demo',
    imagePreset: 'ui-mobile-clinic',
    featured: true,
    published: true,
  },
  {
    id: 'prj-realestate-demo',
    slug: 'real-estate-website-demo',
    title: 'Real Estate Website Demo',
    category: 'Website',
    badgeType: 'Concept / Demo',
    summary:
      'Property listing website concept with plot/home search filters, PKR price calculator, and direct agent callback intake.',
    problem:
      'Real estate buyers struggle to browse verified plot sizes, neighborhood details, and installment plans cleanly on phones.',
    solution:
      'Concept platform displaying clean property cards, map-ready location tags, and instant WhatsApp property inquiry links.',
    technologies: ['React', 'TypeScript', 'Search Filters', 'Lead Capture'],
    outcomeNote: 'Concept / Demo tailored for real estate agencies and housing societies.',
    clientName: 'Concept / Demo',
    imagePreset: 'corporate-web',
    featured: true,
    published: true,
  },
  {
    id: 'prj-gym-concept',
    slug: 'gym-app-concept',
    title: 'Gym App Concept',
    category: 'App',
    badgeType: 'Concept / Demo',
    summary:
      'Fitness club mobile app concept featuring membership renewals, trainer booking, workout tracking, and check-in streaks.',
    problem:
      'Gym owners often miss membership renewals and lack a modern digital companion to keep members motivated.',
    solution:
      'Concept mobile UI combining attendance streaks, custom workout plans, and automated monthly fee reminders.',
    technologies: ['Mobile Design', 'Firebase Auth', 'Notifications', 'TypeScript'],
    outcomeNote: 'Concept / Demo built for fitness centers, sports clubs, and personal trainers.',
    clientName: 'Concept / Demo',
    imagePreset: 'mobile-fintech',
    featured: true,
    published: true,
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'plan-starter',
    name: 'Starter Website',
    priceLabel: 'Rs 25,000',
    billingNote: 'Honest startup rate · Ideal for new businesses',
    description:
      'A crisp, fast-loading responsive website to get your business online quickly with WhatsApp and quote form leads.',
    features: [
      'Up to 5 clean, custom-designed pages',
      'Mobile, tablet & desktop responsive layout',
      'Direct WhatsApp & Contact Form integration',
      'Design preview delivered in 2 days',
      'Free 1 month post-launch support',
    ],
    ctaLabel: 'Choose Starter Website',
    popular: false,
    orderIndex: 1,
    published: true,
  },
  {
    id: 'plan-business',
    name: 'Business Website',
    priceLabel: 'Rs 55,000',
    billingNote: 'Most Popular · Complete startup growth package',
    description:
      'Full interactive business website with user login, live project dashboard, Firebase database, and Google Sheets sync.',
    features: [
      'Up to 10 custom-built pages & interactive sections',
      'User Login, Dashboard & Admin Panel powered by Firebase',
      'Google Sheets integration for leads & project tracking',
      'Interactive price calculator, demo showcase & SEO setup',
      'Free 1 month priority support + installment option',
    ],
    ctaLabel: 'Choose Business Website',
    popular: true,
    orderIndex: 2,
    published: true,
  },
  {
    id: 'plan-custom-app',
    name: 'Custom App',
    priceLabel: 'Get Quote',
    billingNote: 'Tailored scope · Mobile App, Store or Software',
    description:
      'Custom Android/iOS apps, multi-vendor e-commerce stores, school/clinic portals, or bespoke business software.',
    features: [
      'Free initial discovery discussion via WhatsApp/Email',
      'Interactive Figma prototype before coding begins',
      'Custom Web Portal, Mobile App, or E-Commerce store',
      'Secure cloud database, user roles & Sheets integration',
      'Milestone-based installments & free 1 month support',
    ],
    ctaLabel: 'Get Quote for Custom App',
    popular: false,
    orderIndex: 3,
    published: true,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    clientName: 'Prof. Kamran Baloch',
    businessName: 'Software Engineering Mentor · Quetta',
    quote:
      'What stands out about QuettaSoft is their honesty and craft. Instead of overpromising, they focus on clean architecture, fast turnaround, and listening directly to local business needs.',
    rating: 5,
    initials: 'KB',
    orderIndex: 1,
    published: true,
  },
  {
    id: 'test-2',
    clientName: 'Zainab Tareen',
    businessName: 'Startup Community Advisor · Balochistan',
    quote:
      'Quetta businesses deserve modern software without big-city agency markups. Having a dedicated startup team here that replies within an hour and shows real design previews early is refreshing.',
    rating: 5,
    initials: 'ZT',
    orderIndex: 2,
    published: true,
  },
  {
    id: 'test-3',
    clientName: 'Saadullah Khan',
    businessName: 'Early Prototype Reviewer · Quetta',
    quote:
      'I tested their concept demos and dashboard workflow—everything feels fast, clear, and thoughtfully designed for mobile users across Pakistan. Excited to see their first client launches.',
    rating: 5,
    initials: 'SK',
    orderIndex: 3,
    published: true,
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How much does a website cost?',
    answer:
      'Our honest startup packages start from Rs 15,000 for focused services/UI design, Rs 25,000 for a complete Starter Website (up to 5 pages), and Rs 55,000 for a Business Website with Firebase login, dashboard, and Google Sheets sync. You can also try our live Cost Calculator above for an instant estimate.',
    orderIndex: 1,
    published: true,
  },
  {
    id: 'faq-2',
    question: 'How long will it take?',
    answer:
      'We share an interactive design preview within 2 days so you can review the look early. A Starter Website launches in 5–7 business days, a Business Website takes 10–14 days, and Custom Apps take 3–6 weeks depending on features.',
    orderIndex: 2,
    published: true,
  },
  {
    id: 'faq-3',
    question: 'Are you a real company?',
    answer:
      'Yes! QuettaSoft is a genuine, founder-led software startup based in Quetta, Balochistan, Pakistan. We are transparent about being a new startup—you work directly with our developers with zero middlemen, clear milestone demos, and open communication via WhatsApp or am0772764@gmail.com.',
    orderIndex: 3,
    published: true,
  },
  {
    id: 'faq-4',
    question: 'Do you provide support after launch?',
    answer:
      'Yes—every project includes 1 full month of complimentary support after launch for bug fixes, minor content tweaks, and guidance. Extended monthly maintenance is optional and affordable whenever you need ongoing updates.',
    orderIndex: 4,
    published: true,
  },
  {
    id: 'faq-5',
    question: 'Can I pay in installments?',
    answer:
      'Yes! To support local startups and small businesses, we use milestone payments: 40% to start after approving our free discussion, 30% once you approve the live staging preview, and the final 30% on launch.',
    orderIndex: 5,
    published: true,
  },
  {
    id: 'faq-6',
    question: 'How do I contact you?',
    answer:
      'Email us directly at am0772764@gmail.com, send a message on WhatsApp (+92 319 2288680), or submit the quote form below. We reply within 1 hour during working hours.',
    orderIndex: 6,
    published: true,
  },
];

/* Legacy course & update exports preserved cleanly for existing Firestore LMS routes */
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
    syllabusNote: 'Detailed module breakdown will be published by QuettaSoft.',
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
      'A structured introduction to Python programming tailored for students, beginners, and aspiring software engineers.',
    level: 'Beginner',
    duration: null,
    fee: null,
    prerequisites: null,
    learningFocus: [
      'Variables, control flow, functions, and modular Python code',
      'Working with lists, dictionaries, sets, and file operations',
      'Debugging practices and structured problem-solving habits',
    ],
    syllabusNote: 'Detailed module breakdown will be published by QuettaSoft.',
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
    ],
    syllabusNote: 'Detailed module breakdown will be published by QuettaSoft.',
    featured: true,
    published: true,
    isPlaceholder: true,
  },
];

export const UPDATES: UpdatePost[] = [
  {
    id: 'upd-launch',
    slug: 'quettasoft-startup-platform-launch',
    title: 'QuettaSoft Startup Launch — Now Accepting First Clients in Quetta',
    summary:
      'Explore our transparent startup pricing, concept demos, live estimator, and client dashboard with Firebase + Google Sheets sync.',
    body: [
      'We launched QuettaSoft in Quetta to build clean, modern websites, mobile apps, and business software for local companies at honest prices.',
    ],
    category: 'Company News',
    publishDate: 'December 10, 2026',
    pinned: true,
    published: true,
    isSample: false,
  },
];

export const VALUE_PILLARS = [
  {
    index: '01',
    title: 'Full Attention',
    description:
      'You are not just one of 100 clients—every startup project receives our focused personal energy.',
  },
  {
    index: '02',
    title: 'Affordable Startup Pricing',
    description:
      'Honest PKR packages with clear deliverables, zero agency overhead, and flexible installment options.',
  },
  {
    index: '03',
    title: 'Direct Talk With Developer',
    description:
      'No middleman or slow account managers—discuss ideas directly with the developer building your software.',
  },
  {
    index: '04',
    title: 'Modern Design & Tech',
    description:
      'Latest React, TypeScript, Firebase, and Google Sheets integrations designed for speed on every screen.',
  },
];

export const AUDIENCE_GROUPS = [
  {
    title: 'Local Shops & Restaurants',
    detail: 'Fast mobile websites, digital menus, and WhatsApp order flows.',
  },
  {
    title: 'Founders & Startups',
    detail: '2-day interactive prototypes and honest MVP web or mobile apps.',
  },
  {
    title: 'Boutiques & Retail',
    detail: 'Clean e-commerce stores built for Cash on Delivery across Pakistan.',
  },
  {
    title: 'Schools, Clinics & Gyms',
    detail: 'Custom booking portals, record systems, and Google Sheets sync.',
  },
];

export const SERVICE_SELECT_OPTIONS: string[] = [
  'Web Development',
  'Mobile App Development',
  'UI/UX Design',
  'E-Commerce Store',
  'Business Software',
  'Logo & Branding',
];
