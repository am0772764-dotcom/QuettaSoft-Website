# QuettaSoft — Product Requirements Document (PRD)
**Version:** 1.0  
**Status:** Approved requirements baseline for initial Bolt.new build  
**Prepared:** 6 December 2026  
**Product:** QuettaSoft public website, course platform and administration portal

---

## 1. Product overview

QuettaSoft is an AI-enabled technology company based in Quetta, Pakistan. It provides IT services and professional technology courses for businesses, institutions, students and individuals.

The website must work as three connected products:

1. **Public company website** — explains QuettaSoft, its services, capabilities, portfolio and contact options.
2. **Learning platform (LMS)** — lets visitors discover courses, register for a limited student account, enroll and access learning material.
3. **Private administration portal** — lets authorized administrators manage courses, lessons, enrollments, projects, services, announcements, testimonials, inquiries and selected website content.

This must be a functional application backed by a real database and authentication, not merely a static visual mockup.

### 1.1 Product goals

- Establish a credible and modern online identity for QuettaSoft.
- Generate qualified business inquiries through WhatsApp and website forms.
- Promote and sell/offer IT courses.
- Allow QuettaSoft administrators to publish new courses and lessons without changing source code.
- Publish recent updates and announcements that appear prominently on the homepage.
- Give students and customers individual accounts with limited, role-appropriate access.
- Keep the experience simple, responsive, accessible and fast.

### 1.2 Success criteria

The initial release is successful when:
- Visitors can understand the company and its services quickly.
- Every primary navigation item and call-to-action works.
- Visitors can submit an inquiry and open a WhatsApp conversation.
- Visitors can browse courses and submit enrollment requests.
- Students can securely sign in and access only courses/content assigned to them.
- Admins can create, edit, publish, unpublish and archive courses and lessons.
- Admins can publish updates that appear on the homepage.
- Admins can manage inquiries, enrollments, portfolio entries and core site content.
- Unauthorized users cannot access admin pages or data.
- Core pages work on mobile, tablet and desktop.

---

## 2. Business identity and brand

### 2.1 Company details

| Field | Requirement |
|---|---|
| Company name | QuettaSoft |
| Business type | AI-enabled IT services and education company |
| Location | Quetta, Balochistan, Pakistan |
| Phone / WhatsApp | 03192288680 |
| Office | No physical office currently; operate digitally |
| Website language | English |
| Logo | Use the user-provided QuettaSoft logo asset |
| Recommended website tagline | **Empowering Businesses. Enabling Futures.** |

The uploaded logo contains the QuettaSoft wordmark, a stylized Q symbol and the phrase “Your Partner in Smart Solutions.” Preserve the supplied logo artwork. The recommended tagline above is the website's primary marketing tagline; do not redraw or distort the logo. If the existing logo includes its own tagline, retain it inside the logo image.

Do not invent a company email, street address, office, client list, testimonials, awards or business statistics. Omit unavailable details or mark them as configurable placeholders in the admin panel.

### 2.2 Brand personality

- Innovative and AI-aware, but trustworthy and approachable.
- Professional enough for business owners and institutions.
- Friendly and encouraging for students and beginners.
- Clear language; avoid exaggerated claims and unnecessary technical jargon.

### 2.3 Visual direction

**Creative modern** design with a balanced use of 3D graphics.

Recommended palette:
- Deep midnight navy: `#0B1020`
- Dark blue: `#111B35`
- Electric blue: `#248BFF`
- Cyan accent: `#28D7E5`
- Violet accent: `#8067F5`
- Soft white: `#F5F7FC`
- Muted text: `#AAB5C8`

Use gradients sparingly for highlights and calls to action. Maintain strong contrast and consistent design tokens. Use a clean sans-serif font such as Inter or Manrope.

### 2.4 Graphics and motion

- Create a distinctive hero visual using a tasteful 3D abstract technology object, connected nodes, digital shapes or an abstract AI-inspired form.
- Use 3D visuals selectively in the hero and a few feature areas; do not make every section visually busy.
- Use subtle hover states, card lift, button feedback, scroll reveal and restrained transitions.
- Use real, relevant illustrations or quality image assets for service/course cards.
- Avoid generic stock-photo overload, excessive particles, constant motion and distracting backgrounds.
- Respect `prefers-reduced-motion`; provide a reduced-motion experience.
- Optimize all images and 3D assets. Provide a static fallback if 3D fails or is unsupported.
- Never use the logo as a background texture or stretch/crop it.

---

## 3. Target audiences

The website serves all of the following:
1. Small and medium businesses, shops and service providers.
2. Restaurants, clinics and other local businesses.
3. Schools, colleges and educational institutions.
4. Startups, entrepreneurs and corporate organizations.
5. Students, job seekers and beginners learning IT skills.
6. Individuals seeking practical technology training.

Design navigation and content so both business clients and students can quickly find their relevant path.

---

## 4. Scope and release approach

### 4.1 Initial release (MVP)

Build:
- Public website and all primary pages.
- Services catalogue.
- Portfolio/projects section.
- Course catalogue and course detail pages.
- Student registration, login and limited student dashboard.
- Course enrollment request workflow.
- Course content/lesson access for enrolled students.
- Admin authentication and protected admin dashboard.
- Admin course, lesson, enrollment, inquiry, portfolio and announcement management.
- Homepage recent-updates/announcements section.
- WhatsApp contact integration.
- Responsive layout and basic SEO.

### 4.2 Explicitly out of scope unless approved later

Do not silently add complex features that increase cost or delay launch:
- Native Android/iOS applications.
- Live video conferencing.
- Built-in live chat staffed by agents.
- Automated recurring subscriptions.
- Complex multi-instructor payroll or commission management.
- Public user-to-user messaging or social network features.
- Automated payment gateway integration. Keep payment method/status fields configurable and manually manageable initially.
- AI chatbot that claims to answer from a company knowledge base unless a real AI provider and secure server-side integration are configured.

The architecture should allow future expansion without pretending these features already work.

---

## 5. Site map and navigation

### 5.1 Public navigation

- Home
- About
- Services
- Portfolio
- Courses
- Updates
- Contact
- Sign in / Register

Use a responsive navigation bar with a clear primary CTA such as **Get a Quote** or **Explore Courses**. On mobile, use an accessible menu drawer.

### 5.2 Account navigation

After login, show role-appropriate navigation:
- Student: My Dashboard, My Courses, Profile, Announcements, Sign out.
- Customer (if customer accounts are enabled): Dashboard, My Inquiries, Profile, Sign out.
- Admin: Admin Dashboard and management sections.

### 5.3 Required pages

1. Home
2. About QuettaSoft
3. Services listing
4. Individual service detail/template
5. Portfolio listing
6. Portfolio project detail/template
7. Courses listing
8. Course detail
9. Student registration
10. Login
11. Forgot/reset password
12. Student dashboard
13. Course learning area / lesson page
14. Updates listing
15. Update detail
16. Contact / request a quote
17. Privacy policy
18. Terms of use
19. Admin dashboard and management pages
20. Not-found page

---

## 6. Page-level requirements

### 6.1 Home page

Required sections, in this order or a similarly clear hierarchy:

1. **Announcement strip** — show the latest active/high-priority update if one exists. Admin-controlled; hide when no published update exists.
2. **Header/navigation** — logo, primary links, account actions and mobile menu.
3. **Hero** — headline, short company value proposition, primary CTA (“Get a Quote”), secondary CTA (“Explore Courses”), and optimized 3D/illustrative visual.
4. **Trust/value proposition** — concise explanation of how QuettaSoft helps businesses and learners. Do not invent client statistics.
5. **Services preview** — cards for the four core service groups.
6. **Why QuettaSoft** — practical benefits such as tailored solutions, AI-enabled thinking, clear communication and ongoing support. Avoid unsupported guarantees.
7. **Featured portfolio** — admin-selected projects. Clearly label sample/demo work as “Concept” or “Demo”.
8. **Featured courses** — admin-selected published courses.
9. **Latest updates** — latest published announcements/news, managed by admins.
10. **Call to action** — business inquiry and course discovery options.
11. **Footer** — navigation, service/course links, phone/WhatsApp, location stated only as Quetta, Pakistan, and legal links.

The homepage must be manageable from the admin panel where practical: featured items, announcement visibility, section content and CTA text.

### 6.2 About page

Include:
- Company overview.
- Mission and vision.
- Values: practical innovation, quality, accessibility, transparency and continuous learning.
- Who QuettaSoft serves.
- CTA to contact the company.

Use editable copy. Do not invent founding dates, staff names, office details or company history.

### 6.3 Services

The confirmed service catalogue is:

1. Website Development
   - Business websites, responsive websites and tailored web experiences.
2. AI Integration & AI Automation
   - Integrating appropriate AI capabilities and automating repetitive business workflows.
3. School & College Management Systems
   - Tailored education administration solutions. Do not claim a complete product module unless it is actually implemented.
4. Database Management
   - Database design, organization, integration and maintenance services.

Each service needs:
- Name, summary, detailed description, icon/image, benefits, ideal customer, CTA.
- A “Request this service” action that opens the inquiry form with the service preselected.
- Admin create/edit/publish/unpublish controls.

### 6.4 Portfolio

- Grid/list of projects with category filters.
- Project detail page with title, summary, problem, solution, technologies (optional), images and outcome.
- Admin can create, edit, publish, unpublish and feature projects.
- Support screenshots and image uploads.
- Never present invented projects as completed client work. Provide clearly marked demo/concept entries until genuine work is added.
- External project links are optional and must be validated before display.

### 6.5 Courses catalogue

Confirmed initial course categories:
1. Web Development
2. Python Programming
3. Full Stack Development
4. Computer Fundamentals
5. Microsoft Office

Course cards show:
- Course title and category.
- Short description.
- Level (Beginner/Intermediate/Advanced).
- Duration, if supplied by admin.
- Fee, if supplied by admin; otherwise show “Contact for details”.
- Thumbnail.
- Published status.
- CTA: View Course.

Course listing should support category filters and text search. Do not show unpublished courses to public visitors.

### 6.6 Course detail page

Each course detail page should support:
- Title, description and learning outcomes.
- Syllabus/modules and lessons.
- Prerequisites.
- Level and duration.
- Fee or “Contact for details”.
- Course thumbnail/preview media.
- Enrollment CTA.
- Enrollment requirements/status.
- Related courses.

Only display information entered and published by an admin. If a field is missing, hide it or show a neutral “Details coming soon” label rather than inventing data.

### 6.7 Learning platform (LMS)

Implement a functional, limited LMS.

**Student capabilities**
- Register with name, email and password.
- Verify email if Supabase email confirmation is enabled.
- Sign in and sign out.
- Reset password.
- Edit limited profile information.
- Browse public courses.
- Submit an enrollment request.
- View enrollment status: Pending, Approved, Rejected or Completed.
- Access lessons only after enrollment is approved.
- View course modules and lessons in the correct order.
- Mark lessons complete and see progress.
- View published student announcements.
- See their own enrollment and progress data only.

**Lesson content types**
- Text/rich text.
- Video embed URL from a trusted provider.
- Downloadable file/PDF.
- External resource link.
- Optional quiz support can be added only if fully implemented and tested.

**Access rules**
- Students cannot create or publish courses.
- Students cannot access admin pages.
- Students cannot view other students' profiles, enrollments or progress.
- Students can access only courses for which they have an approved enrollment.
- Protect video/file URLs and storage access where practical; do not expose private course files publicly.

### 6.8 Updates and announcements

This is a required feature.

- Add an **Updates** page linked in public navigation.
- Show recent published updates prominently on the homepage.
- Admin can create, edit, publish, unpublish, pin and schedule updates if scheduling is supported.
- Update fields: title, short summary, body, cover image (optional), category, publish date, status and pinned flag.
- Public visitors can read published updates only.
- A pinned/high-priority update may appear in the top announcement strip.
- Provide an update detail page with a shareable URL.
- Draft and unpublished updates must never be visible publicly.

Examples of update categories: Company News, New Courses, Course Announcements, Service Updates and General Announcements.

### 6.9 Contact and quote request

- Display phone number **03192288680**.
- Add a WhatsApp button using the correct international-format WhatsApp link for Pakistan: `https://wa.me/923192288680`.
- Add an inquiry form with: name, email, phone (optional), business/organization (optional), inquiry type, service of interest, message and consent checkbox.
- Validate required fields and email format.
- Show a clear success or error state.
- Store submissions in the database and show them in the admin dashboard.
- Prevent spam with server-side validation and rate limiting or an appropriate anti-spam mechanism.
- Do not claim an inquiry was sent unless the database operation succeeds.
- Do not invent an email address or office address.

---

## 7. Accounts, roles and permissions

Use role-based access control. Account access must be limited by role and ownership.

### 7.1 Roles

**Visitor (not logged in)**
- View public pages, published services, portfolio, courses and updates.
- Submit contact/inquiry forms.
- Register or sign in.

**Student**
- Manage own basic profile.
- View public courses.
- Submit and view own enrollment requests.
- Access approved courses and lessons.
- Track own lesson completion.
- View public and student-targeted announcements.
- Cannot manage content, users or other students.

**Customer (optional limited account)**
- If implemented in MVP, can view and track only their own inquiries/project requests and edit limited profile details.
- Cannot access course administration or other customers' records.
- If this role would delay MVP, keep customer inquiry tracking for a later phase and do not create a nonfunctional dashboard.

**Admin**
- Full access to the administration portal.
- Manage courses, modules, lessons, student enrollments, users/roles, inquiries, services, portfolio, updates, testimonials, selected homepage content and site settings.
- View basic operational statistics.
- Only admins can upload and publish courses and lesson material.

### 7.2 Security requirements

- Never allow public self-registration as Admin.
- Create the first admin through a secure, documented setup process (e.g. Supabase dashboard/SQL seed or a server-side administrative invitation).
- Do not hardcode admin credentials or service-role keys in frontend code.
- Use Supabase Auth and database Row Level Security (RLS).
- Verify role and ownership on the server/database, not only by hiding frontend buttons.
- Students can read/write only their own allowed records.
- Admin actions must be authorized by secure policies.
- Validate and sanitize user input.
- Use secure password reset and email confirmation where configured.
- Keep secrets in environment variables and document required variables in `.env.example`.
- Never commit `.env` or secret keys to Git.
- Provide loading, empty, success and error states for authentication and data operations.

---

## 8. Admin dashboard requirements

The admin portal is a major product feature, not a visual placeholder.

### 8.1 Dashboard overview

Show useful counts and recent activity:
- Total registered students.
- Pending enrollments.
- Published courses.
- New/unread inquiries.
- Published portfolio projects.
- Published updates.
- Recent enrollment and inquiry activity.

Only show metrics derived from real database records. Do not use fabricated counts.

### 8.2 Admin modules

1. **Courses**
   - Create, edit, preview, publish, unpublish and archive courses.
   - Manage course title, description, category, level, duration, fee, image and featured status.
2. **Modules and lessons**
   - Add/reorder modules and lessons.
   - Add text, video URLs, files and resource links.
   - Publish/unpublish lessons.
3. **Enrollments**
   - View, search and filter enrollment requests.
   - Approve, reject or mark completed.
   - Assign a student to a course.
   - Record optional manual payment status/reference if needed; do not integrate a gateway in MVP.
4. **Students and users**
   - View users and role.
   - Update permitted profile/role fields securely.
   - Suspend/deactivate accounts if supported.
   - Never expose passwords.
5. **Services**
   - Create/edit/reorder/publish services.
6. **Portfolio**
   - Create/edit/publish projects, upload images, feature/unfeature and categorize.
7. **Updates**
   - Create/edit/publish/unpublish/pin announcements.
8. **Inquiries**
   - View, search, filter and update inquiry status (New, In Progress, Responded, Closed).
   - Add internal admin notes.
9. **Testimonials**
   - Add/edit/publish testimonials only with authentic supplied customer permission/content.
10. **Homepage/site content**
    - Manage selected hero text, CTA labels, featured courses/projects, announcement strip and footer contact details.
11. **Settings**
    - Manage public phone/WhatsApp and other approved settings.
    - Do not allow changing protected system secrets from the UI.

### 8.3 Admin usability

- Simple sidebar navigation.
- Clear page titles and action buttons.
- Search, filters, pagination and confirmation before destructive actions.
- Image/file upload with progress and validation.
- Draft/published status indicators.
- Preview before publishing where practical.
- Empty states explaining how to add the first item.
- Responsive enough for tablet use; desktop is the primary admin experience.

---

## 9. Functional requirements and acceptance criteria

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-01 | Public navigation | All links open the correct page; mobile menu opens/closes accessibly. |
| FR-02 | WhatsApp contact | Contact buttons open a WhatsApp conversation with 923192288680. |
| FR-03 | Inquiry form | Valid submissions are stored and appear in admin; invalid submissions show errors. |
| FR-04 | Services | Admin-published services appear publicly; unpublished services do not. |
| FR-05 | Portfolio | Filters work; demo projects are clearly labelled; admin changes persist. |
| FR-06 | Course catalogue | Search and category filters work; only published courses appear. |
| FR-07 | Course enrollment | Student can submit request and see its real status. |
| FR-08 | Student access | Approved student can access assigned course lessons; unapproved student cannot. |
| FR-09 | Lesson progress | Completion state persists and dashboard progress updates. |
| FR-10 | Admin course upload | Admin can create a course, add modules/lessons, upload permitted content and publish it. |
| FR-11 | Recent updates | Admin-published updates appear on homepage and Updates page; drafts remain private. |
| FR-12 | Role protection | Student/visitor cannot access admin functions or another user's private records. |
| FR-13 | Admin inquiries | Admin can view and update inquiry status. |
| FR-14 | Responsive design | Main pages work at common mobile, tablet and desktop widths. |
| FR-15 | Error handling | Database/auth failures show useful errors; no fake success messages. |
| FR-16 | Data persistence | Content and user actions remain after refresh and new login. |

---

## 10. Recommended technology and architecture

Use the following stack unless Bolt.new identifies a concrete compatibility issue and documents an equivalent:

### Frontend
- React with Vite.
- TypeScript preferred for maintainability.
- Tailwind CSS for styling and responsive layout.
- Reusable component system.
- React Router for routing.
- Framer Motion for subtle UI animation.
- Three.js / React Three Fiber only for selected 3D visuals; provide lightweight fallbacks.

### Backend and data
- Supabase for PostgreSQL database, authentication and file storage.
- Supabase Row Level Security (RLS) for authorization.
- Use secure server-side functions/Edge Functions for privileged operations where necessary.
- Keep database schema and setup SQL in the repository.

### Suggested core data model

Create normalized tables (names may be adjusted consistently):

- `profiles` — user profile and role (`student`, `customer`, `admin`).
- `services` — service catalogue and publication status.
- `portfolio_projects` — project details, categories and images.
- `courses` — course information and publication status.
- `course_modules` — ordered modules belonging to a course.
- `lessons` — ordered lessons belonging to a module.
- `enrollments` — student/course relationship, status and timestamps.
- `lesson_progress` — student lesson completion.
- `inquiries` — public contact/quote submissions and admin status.
- `announcements` — updates, publication date, pinned flag and audience.
- `testimonials` — approved testimonial content and publication status.
- `site_settings` — approved editable public settings.
- `admin_notes` — private notes linked to inquiries/enrollments if required.

Include primary keys, foreign keys, timestamps, indexes and constraints. Use UUIDs where appropriate. Define RLS policies for every table containing private or role-restricted data.

### Storage buckets

Suggested buckets:
- `public-site-assets` — public logo, service images, portfolio images and public course thumbnails.
- `course-materials` — private files for enrolled students, protected by storage policies.

Validate file type and size. Do not permit executable uploads. Restrict who can upload and who can read private course files.

### Environment configuration

Provide `.env.example` with placeholders, for example:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Use server-side environment variables for any privileged secret. Never put Supabase service-role keys or other secrets in `VITE_` variables or browser code.

---

## 11. Design system and user experience

### 11.1 Layout

- Consistent max-width content container.
- Clear visual hierarchy and generous spacing.
- Rounded cards and restrained shadows.
- Consistent button sizes and interaction states.
- Reusable form fields and validation messages.
- Clear breadcrumbs or back navigation on nested course/admin pages.

### 11.2 Interaction

- Buttons must perform their stated action.
- Cards that appear clickable must navigate or open the relevant content.
- Forms need client-side and server/database validation.
- Use loading indicators for asynchronous actions.
- Show helpful empty states.
- Confirm destructive actions.
- Avoid dead links, placeholder buttons and fake counters.

### 11.3 Accessibility

- Semantic HTML and logical heading structure.
- Keyboard-accessible navigation and forms.
- Visible focus states.
- Text alternatives for meaningful images.
- Sufficient text/background contrast.
- Labels and accessible error messages for inputs.
- Reduced-motion support.

### 11.4 Performance

- Lazy-load below-the-fold images and 3D scenes.
- Compress and correctly size images.
- Avoid loading heavy 3D assets on every page.
- Use route-level code splitting where appropriate.
- Optimize fonts and avoid unnecessary dependencies.
- Aim for good Core Web Vitals and a fast mobile experience.

---

## 12. SEO and sharing

- Unique page title and meta description for each public page.
- Open Graph metadata for sharing.
- Descriptive URLs/slugs.
- Sitemap and robots.txt.
- Structured data where appropriate (Organization, Course, and relevant service markup only when accurate).
- Meaningful image alt text.
- Public pages should be indexable; admin, account, login and private lesson pages should not be indexed.

---

## 13. Content and data integrity

- Use the supplied QuettaSoft logo.
- Use the phone number and WhatsApp number provided in this document.
- Website language is English at launch.
- Do not invent a company email or physical office address.
- Do not fabricate customer testimonials, clients, project outcomes, course ratings, student counts or success statistics.
- Demo portfolio items must be visibly labelled as demo/concept projects.
- Course duration, fees, instructor names and syllabus details must be admin-entered.
- Use polished placeholder copy only where clearly editable and not presented as a factual claim.

---

## 14. Testing plan

Before declaring the website complete, test:

### Public website
- Desktop, tablet and mobile navigation.
- Every page and internal link.
- WhatsApp link and phone link.
- Inquiry form success, invalid input and database failure.
- Search/filter behaviour.
- Announcement visibility and detail pages.

### Authentication and permissions
- Student registration, login, logout and password reset.
- Admin login.
- No public admin registration.
- Student cannot open admin routes.
- Student cannot view another student's profile, enrollment or progress.
- Unapproved student cannot access protected lessons.
- Approved student can access only the assigned course.
- RLS policies block unauthorized direct database requests.

### Admin workflows
- Create/edit/publish/unpublish a course.
- Add modules and lessons.
- Upload a course thumbnail and protected lesson file.
- Approve/reject an enrollment.
- Publish an update and verify it appears on the homepage.
- Create/edit a portfolio project.
- View and update an inquiry.
- Verify changes persist after refresh.

### Quality
- No console-breaking errors.
- No dead buttons or placeholder links.
- Useful loading, empty, success and error states.
- Responsive layouts and reduced-motion behaviour.
- No exposed secrets in frontend bundles or repository.

---

## 15. Delivery requirements for Bolt.new

Bolt.new should produce:

1. A complete working React/Vite application.
2. All public pages and responsive layouts.
3. Functional Supabase authentication and database integration.
4. SQL migrations/schema and RLS policies.
5. Secure admin setup instructions.
6. Course management and limited LMS workflows.
7. Updates/announcement management and homepage display.
8. Portfolio, services and inquiry management.
9. File upload and protected course material access.
10. `.env.example` and setup documentation.
11. README with local development, Supabase setup, admin creation, testing and deployment instructions.
12. A clear list of any features that remain incomplete or require external credentials.

### Definition of done

The work is not complete merely because the homepage looks attractive. It is complete only when the major user journeys work end-to-end with persistent data, authentication and enforced permissions.

If Supabase credentials are not yet available, build the integration structure and clearly explain the exact setup steps. Do not silently replace the required backend with fake local data and claim the platform is fully functional.

---

## 16. Recommended build order

Build and verify in phases:

**Phase 1 — Brand and public foundation**
- Design tokens, logo, navigation, footer, homepage and responsive layout.

**Phase 2 — Company content**
- About, services, portfolio, contact and inquiry storage.

**Phase 3 — Courses and LMS**
- Course catalogue, detail pages, authentication, enrollment, modules, lessons and progress.

**Phase 4 — Admin portal**
- Secure roles, dashboard, course/lesson management, updates, inquiries, portfolio and site content.

**Phase 5 — Security and launch**
- RLS review, access tests, mobile testing, performance, SEO, deployment and documentation.

Do not attempt to build every feature as a disconnected visual mockup in one pass. Keep the application runnable after each phase, reuse components, and test each workflow before moving forward.

---

## 17. Final instruction to the AI builder

Act as a senior product designer and full-stack engineer. Build QuettaSoft as a polished, credible, AI-enabled IT services and education platform. Follow this PRD as the source of truth.

Prioritize clarity, usability, visual quality, security and working functionality over unnecessary complexity. Use the supplied logo. Make the site visually distinctive with a creative modern palette and balanced 3D graphics, while keeping content readable and navigation simple.

Do not omit the student LMS, secure admin-only course publishing, limited user accounts, recent updates on the homepage, or database-backed inquiry workflows. Do not create fake functionality, fabricated business claims or insecure admin shortcuts. Where a decision is not specified, choose the simplest maintainable implementation and document the decision.
