# 03 — Full Website Sitemap & Admin Navigation

---

## 1. Public Website Sitemap (29 Pages — All SEO & CMS-Editable)

All public routes support `/en/...` (default, or root `/...`) and `/hi/...` via `next-intl`, Server-Side Rendering / ISR, canonical tags, Open Graph metadata, and XML sitemap inclusion.

| # | Page | Route | Division / Purpose | Key Interactive / Dynamic Features |
|---:|---|---|---|---|
| 1 | Home | `/` | Brand Flagship | Cinematic Hero + 17 sections (listed below) |
| 2 | About Us | `/about` | Brand | Story, Mission, Vision, Founders, Values (CMS) |
| 3 | Music Production | `/music-production` | Production | Overview of all 21 production services + sample players |
| 3a | Individual Production Service | `/music-production/[slug]` | Production | Description, inclusions, audio/video sample, pricing/quote, enquiry & booking CTA |
| 4 | Recording Studio | `/recording-studio` | Studio | All 11 recording services + rooms overview |
| 5 | Music Academy | `/academy` | Academy | Academy overview, learning modes, DAW training, CTA |
| 6 | All Courses | `/courses` | Academy | Filterable catalog (category, level, mode, DAW/instrument) |
| 7 | Individual Course Details | `/courses/[slug]` | Academy | Syllabus modules, duration, faculty, fees/installments, Enroll & Demo CTAs |
| 8 | Our Artists | `/artists` | Brand / Production | Artist profiles, featured tracks, social links |
| 9 | Our Faculty | `/faculty` | Academy | Real verified faculty bios, specializations, courses taught |
| 10 | Studio Facilities | `/facilities` | Studio | Rooms, acoustic specs, verified equipment list, photos |
| 11 | Music Portfolio | `/portfolio` | Production | Filterable categories (9 categories) + YouTube/Spotify embeds |
| 12 | Audio Player | `/player` | Production | Dedicated full-playlist waveform audio player (no autoplay) |
| 13 | Video Portfolio | `/videos` | Production | Studio sessions, music videos, reels, embeds |
| 14 | Gallery | `/gallery` | Brand | Categorized photo gallery with lightbox |
| 15 | Student Performances | `/student-performances` | Academy | Verified performances (only consented students) |
| 16 | Testimonials | `/testimonials` | Brand | Verified client/student/parent reviews |
| 17 | Pricing and Packages | `/pricing` | All Divisions | Studio hourly/half/full-day, production & academy packages |
| 18 | Book Studio | `/book-studio` | Studio | Live availability check, room selector, booking request + advance option |
| 19 | Book Demo Class | `/book-demo` | Academy | Course selector, preferred slot, lead capture + confirmation |
| 20 | Online Admission | `/admission` | Academy | Multi-step Form A–G, save/resume draft, PDF/print, duplicate check |
| 21 | Workshops and Events | `/events` | All Divisions | Upcoming/past events, details & registration/payment |
| 22 | Blog | `/blog` & `/blog/[slug]` | SEO / Brand | CMS blog articles, categories, reading time, sharing |
| 23 | Careers | `/careers` | HR | Open roles + application submission |
| 24 | Frequently Asked Questions | `/faq` | Support | Categorized accordion (Academy, Studio, Production, Fees) |
| 25 | Contact Us | `/contact` | Support | Enquiry form, branch address, map embed, WhatsApp click-to-chat |
| 26 | Student Login | `/login` | Auth Entry | Role-aware login (Student, Parent, Faculty, Client, Staff) + Forgot Password |
| 27 | Privacy Policy | `/privacy-policy` | Legal | CMS-editable, DPDP Act 2023 disclosures & minor data rules |
| 28 | Terms and Conditions | `/terms` | Legal | CMS-editable platform, studio & academy terms |
| 29 | Cancellation and Refund Policy | `/refund-policy` | Legal | CMS-editable refund/reschedule policies |
| + | QR Verification (utility) | `/verify/[type]/[code]` | Trust | Minimal public verification for Certificates & Student ID cards (`noindex`) |
| + | SEO Utility | `/sitemap.xml`, `/robots.txt` | SEO | Dynamic XML sitemap; `Disallow` on private portals & APIs |

---

## 2. Homepage Section Architecture (`/`)

1. **Hero Section:**
   - Main Heading: `YOUR MUSIC. YOUR DREAM. YOUR WAVES.`
   - Subheading: `Professional Music Production, Recording and Music Education.`
   - Description: Exact brand copy from Master Prompt Section 7.
   - Subtle animated electric-blue audio waveform + optional optimized muted looping background video (poster fallback, respects `prefers-reduced-motion`).
   - Primary CTAs: **Book Studio** | **Join Music Classes** | **Book Free Demo Class** *(feature-flagged by owner CMS setting)* | **Listen to Our Work**
2. **Three Business Divisions** (Production | Recording Studio | Music Academy)
3. **About Blue Waves**
4. **Music Production Services** (featured grid + link to full 21 services)
5. **Recording Studio Services** (featured rooms & recording services)
6. **Popular Music Courses** (CMS-pinned active courses)
7. **Featured Artists**
8. **Experienced Faculty** (only published, verified profiles)
9. **Studio Facilities**
10. **Featured Music Portfolio** (inline waveform mini-player, user-triggered play only)
11. **Student Performances** (consented items only)
12. **Upcoming Workshops**
13. **Testimonials** (verified only; hidden cleanly if empty)
14. **Pricing Packages**
15. **Contact and Enquiry Form** (wired to CRM `enquiries` table)
16. **Social Media Links**
17. **Footer** (divisions, quick links, legal links, contact, language switcher `EN | हिंदी`, PWA install prompt)

---

## 3. Authenticated Portal Route Groups (`noindex, nofollow`)

| Portal | Base Path | Allowed Roles |
|---|---|---|
| **Unified Admin / Staff Panel** | `/admin/*` | `super_admin`, `academy_admin`, `receptionist`, `accountant`, `studio_manager`, `sound_engineer` (menu & API filtered by granular permissions) |
| **Student Portal** | `/student/*` | `student` |
| **Faculty Portal** | `/faculty-portal/*` | `faculty` *(kept separate from public `/faculty` bio showcase)* |
| **Parent / Guardian Portal** | `/parent/*` | `parent_guardian` |
| **Client Portal** | `/client/*` | `client` |
| **Admission Draft Resume** | `/admission/resume/[token]` | Token-authenticated applicant (signed short-lived link / OTP) |

---

## 4. Complete Admin Panel Sidebar (All 47 Items, Collapsible Groups)

Includes **Global Command Search (`Ctrl+K`)**, **Theme Toggle (Light/Dark)**, **Branch Switcher** (for authorized multi-branch users), **Language Toggle (`EN/हिंदी`)**, and **Quick Actions Bar**: `New Admission` | `Add Enquiry` | `Collect Fees` | `Mark Attendance` | `Book Studio` | `Create Project` | `Add Expense` | `Generate Receipt`.

| Group | # | Sidebar Module | Route |
|---|---:|---|---|
| **Overview** | 1 | Dashboard | `/admin` |
| **CRM & Admissions** | 2 | Enquiries and CRM | `/admin/crm/enquiries` |
| | 3 | Demo Classes | `/admin/crm/demos` |
| | 4 | Online Admissions | `/admin/admissions` |
| **Academy & Students** | 5 | Students | `/admin/students` |
| | 6 | Parents and Guardians | `/admin/guardians` |
| | 7 | Courses | `/admin/courses` |
| | 8 | Course Syllabus | `/admin/syllabus` |
| | 9 | Batches | `/admin/batches` |
| | 10 | Timetable | `/admin/timetable` |
| | 11 | Attendance | `/admin/attendance` |
| **LMS & Credentials** | 12 | LMS | `/admin/lms` |
| | 13 | Lessons | `/admin/lms/lessons` |
| | 14 | Assignments | `/admin/lms/assignments` |
| | 15 | Examinations | `/admin/examinations` |
| | 16 | Results | `/admin/results` |
| | 17 | ID Cards | `/admin/id-cards` |
| | 18 | Certificates | `/admin/certificates` |
| **People & HR** | 19 | Faculty | `/admin/faculty` |
| | 20 | Employees | `/admin/employees` |
| | 21 | Payroll | `/admin/payroll` |
| **Fees & Billing** | 22 | Fees | `/admin/fees` |
| | 23 | Installments | `/admin/installments` |
| | 24 | Receipts | `/admin/receipts` |
| | 25 | Discounts and Scholarships | `/admin/discounts` |
| **Studio & Production** | 26 | Studio Rooms | `/admin/studio/rooms` |
| | 27 | Studio Booking | `/admin/studio/bookings` |
| | 28 | Clients | `/admin/clients` |
| | 29 | Quotations | `/admin/quotations` |
| | 30 | Music Production Projects | `/admin/production/projects` |
| **Inventory** | 31 | Equipment and Inventory | `/admin/inventory/equipment` |
| | 32 | Maintenance | `/admin/inventory/maintenance` |
| **Accounting & ERP** | 33 | Accounts | `/admin/accounting` |
| | 34 | Expenses | `/admin/accounting/expenses` |
| | 35 | Suppliers | `/admin/accounting/suppliers` |
| **Analytics** | 36 | Reports | `/admin/reports` |
| **Website & Media** | 37 | Website CMS | `/admin/cms` |
| | 38 | Music Portfolio | `/admin/media/portfolio` |
| | 39 | Gallery | `/admin/media/gallery` |
| | 40 | Events | `/admin/cms/events` |
| | 41 | Blog | `/admin/cms/blog` |
| **Communication** | 42 | Notifications | `/admin/notifications` |
| **Administration** | 43 | User Management | `/admin/users` |
| | 44 | Roles and Permissions | `/admin/roles` |
| | 45 | Audit Logs | `/admin/audit-logs` |
| | 46 | Backup | `/admin/backup` |
| | 47 | Settings | `/admin/settings` |

### Role-Specific Portal Sidebars
- **Student Dashboard (20 items):** My Profile, My Courses, My Batch, Class Timetable, My Attendance, Video Lessons, Audio Lessons, Music Notes, Practice Material, Assignments, Practice Submissions, My Fees, Pay Fees, Download Receipts, Exam Results, Progress Report, My ID Card, Certificates, Notifications, Support.
- **Faculty Dashboard (15 items):** Today's Classes, My Batches, Assigned Students, Mark Attendance, Class Schedule, Upload Lessons, Upload Practice Material, Create Assignments, Review Submissions, Student Assessment, Examination Marks, Student Feedback, Leave Application, Salary Details, Notifications.
- **Parent Dashboard (11 items):** Linked Student Profiles, Admission Information, Class Timetable, Attendance, Fee Status, Payment History, Online Payment, Progress Reports, Examination Results, Faculty Feedback, Important Notifications.
- **Client Portal (6 items):** My Profile, My Studio Bookings, My Quotations, My Projects & Updates, Invoices & Payments, Authorized Delivery Files.
