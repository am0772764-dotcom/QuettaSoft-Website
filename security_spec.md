# QuettaSoft Security Specification (Phases 2 & 3)

## 1. Data Invariants
1. **Default Deny:** Every unspecified Firestore path is denied for both read and write.
2. **Role Integrity:** Only verified admins (`/admins/{uid}` or verified runtime bootstrap email `am0772764@gmail.com` with `email_verified == true`) hold admin privileges. A student or visitor can never create `/admins/{uid}` or set `role: 'admin'` on `/users/{uid}`.
3. **PII Isolation:** `/users/{uid}`, `/inquiries/{inquiryId}`, and `/enrollments/{enrollmentId}` contain personal contact information (`email`, `phone`). Non-admins cannot read `/inquiries`; students can read/write only their own `/users/{uid}`, `/enrollments`, and `/lessonProgress` records.
4. **Published-Only Public Reads:** Unauthenticated visitors and students can read `services`, `courses`, `portfolioProjects`, `updates`, and `/courses/{courseId}/modules` only when `published == true`, enforced directly in `allow get` and `allow list`.
5. **Enrolment-Gated Protected Lessons:** Lessons under `/courses/{courseId}/lessons/{lessonId}` (including text, video URLs, and downloadable resource links) are strictly denied to unauthenticated users and unapproved students. Read access requires `isAdmin()` OR an existing `/enrollments/{uid}__{courseId}` document with `status in ['approved', 'completed']`.
6. **Immutable Timestamps & Keys:** Every document creation validates `request.time` server timestamps and enforces strict `hasAll` / `hasOnly` key allowlists.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Role Escalation on Registration:** Student creates `/users/{uid}` with `role: 'admin'` -> **DENIED**.
2. **Role Escalation on Profile Update:** Student updates `/users/{uid}` changing `role` from `'student'` to `'admin'` -> **DENIED**.
3. **Admin Grant Self-Write:** Student creates `/admins/{uid}` -> **DENIED**.
4. **Cross-User PII Read:** Student A attempts `get(/users/studentB)` or `list(/users)` -> **DENIED**.
5. **Public Inquiry Scraping:** Visitor or Student attempts `get(/inquiries/{id})` or `list(/inquiries)` -> **DENIED**.
6. **Shadow Field Injection on Inquiry:** Visitor creates `/inquiries/{id}` with `status: 'responded'` or `adminNotes: 'approved'` -> **DENIED**.
7. **Self-Approved Enrolment Fraud:** Student creates `/enrollments/{uid}__{courseId}` with `status: 'approved'` or `paymentStatus: 'verified'` -> **DENIED**.
8. **Enrolment Status Escalation Update:** Student updates `/enrollments/{uid}__{courseId}` changing `status` from `'pending'` to `'approved'` or editing `adminRemarks` -> **DENIED**.
9. **Unapproved Lesson Scraping:** Signed-in student with `'pending'` or `'rejected'` enrolment attempts `get` or `list` on `/courses/{courseId}/lessons` -> **DENIED**.
10. **Cross-Student Enrolment & Progress Read/Write:** Student A queries `/enrollments` or writes `/lessonProgress/{studentB}__{lessonId}` -> **DENIED**.
11. **ID Poisoning & XSS URL Injection:** Client targets oversized IDs or Admin/Student injects `javascript:` URI into `videoUrl` / `resourceUrl` -> **DENIED**.
12. **Backdated Timestamp Spoofing:** Client writes `createdAt` or `updatedAt` with a custom timestamp instead of `request.time` -> **DENIED**.
