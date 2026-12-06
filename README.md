# QuettaSoft — Public Website & Learning Platform

**Descriptor:** AI Enabled  
**Tagline:** Empowering Businesses. Enabling Futures.  
**Location:** Quetta, Balochistan, Pakistan (digital-first)  
**WhatsApp / Phone:** +92 319 2288680 (`https://wa.me/923192288680`)  

## Overview

QuettaSoft is a full-stack public website, Student Learning Management System (LMS), and protected Admin Dashboard built with React, TypeScript, Tailwind CSS, Firebase Authentication, and Cloud Firestore.

### Key Implemented Features
- **Public Royal 3D Website:**
  - Interactive 3D orbital core & node network hero showcase (`HeroCanvas3D`), service catalogue (`/services`, `/services/:slug`), courses catalogue (`/courses`, `/courses/:slug`), editable concept portfolio (`/portfolio`, `/portfolio/:slug`), announcements (`/updates`, `/updates/:slug`), privacy & terms (`/privacy`, `/terms`), and Firestore-backed enquiry & quote form (`/contact`).
  - Dynamic `usePublicSiteSettings()` propagating live phone, WhatsApp link, location, and tagline updates from `/siteSettings/public` across Navbar, Footer, Home Contact CTA, and Contact page.
- **Authentication & Role-Based Security:**
  - Verified Google Sign-In (`signInWithPopup`) on `/login` and `/register`.
  - Automatic role-locked `users/{uid}` creation (`role: 'student'` enforced by `firestore.rules` for all non-admins).
  - Admin access verified strictly via `/admins/{uid}` or the bootstrapped admin email (`am0772764@gmail.com`) in `firestore.rules`.
- **Student Portal (`/student`):**
  - Live enrolments list (`pending`, `approved`, `rejected`, `completed`) and course enrolment requests from `/courses/:slug`.
  - Protected interactive course lesson player delivering modules & lessons gated by `approved`/`completed` enrolment, external `https://` resource/video links, and persistent `lessonProgress` completion tracking.
  - Student Announcements feed synced with published notices and profile management (`displayName`, `phone`, `organization`).
- **Protected Admin Portal (`/admin`):**
  - **Overview:** Live Firestore summary counts (students, pending enrolments, new enquiries, published courses, portfolio items, updates) and recent enrolment/enquiry activity.
  - **Enquiries:** Status management (`new`, `contacted`, `resolved`, `archived`) and private admin notes.
  - **Enrolments:** Approve, reject, mark completed, or set pending with payment/reference notes.
  - **Courses & LMS:** Full CRUD for courses, curriculum modules, and lessons (restricted to valid `https://` media links).
  - **Services, Portfolio & Updates:** Full CRUD for services, portfolio concept/project items, and announcements, plus one-click initial default sync.
  - **Users & Settings:** Student directory inspection and live public site settings management (`/siteSettings/public`).
- **SEO & Sharing:**
  - Per-route `<title>`, `<meta name="description">`, `og:*`, `twitter:*`, dynamic `<link rel="canonical">`, and `noindex, nofollow` on `/login`, `/register`, `/student`, `/admin`, and 404 routes.
  - Factual Schema.org `Organization` / `EducationalOrganization` JSON-LD in `index.html`, `/public/robots.txt`, and `/public/sitemap.xml`.

## Local Development

```bash
npm install
npm run dev
```

The development server runs on `http://localhost:3000`.

### Environment Variables

Reference `.env.example` for optional runtime variables (`APP_URL`, `GEMINI_API_KEY`). Firebase client connectivity is configured in `firebase-applet-config.json`. Never commit secrets or API keys into client-side source files.

### Verification & Security Checks

```bash
npm run lint
npm run build
npx eslint firestore.rules
```

## Security & Admin Setup Notes

- Public visitors can submit enquiries (`create` only on `/inquiries`) and read only `published == true` catalog entries.
- Course modules and lessons (`/courses/{courseId}/modules`, `/lessons`) are protected and readable only by students with an `approved` or `completed` enrolment for that course, or by verified administrators.
- Students can only read and update their own `users/{uid}` display details and their own `lessonProgress` records; they cannot self-assign `role: 'admin'` or inspect other users' data.
- Initial administrator bootstrap uses `am0772764@gmail.com` via verified Google Sign-In; additional admins can be granted via `/admins/{uid}` documents.

## Explicitly Deferred / Out of Scope

- Automated payment gateway processing (only manual payment/reference notes recorded by admins).
- Live video conferencing or real-time live chat support agents.
- Native mobile apps (iOS/Android).
- Unauthenticated or ungrounded AI chatbots (any future AI capability must run exclusively through server-side APIs grounded in approved QuettaSoft data).
