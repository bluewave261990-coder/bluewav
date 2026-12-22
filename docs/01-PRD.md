# 01 — Product Requirements Document (PRD)

**Product:** Blue Waves Music Studio — Unified Digital Platform  
**Version:** 1.0 (Phase 0 Planning Draft)  
**Tagline:** *Where Music Comes to Life.* | *Create. Record. Learn. Inspire.*

---

## 1. Purpose & Vision

Blue Waves Music Studio operates three interconnected creative and educational verticals:
1. **Blue Waves Music Production** — Original songs, composition, arrangement, film/background scoring, mixing, mastering, devotional music, commercial jingles, and album production.
2. **Blue Waves Recording Studio** — Multi-room vocal, instrument, multitrack, podcast, dubbing, voice-over, audiobook, and live band recording with sound engineers and equipment management.
3. **Blue Waves Music Academy** — Structured offline, online, and hybrid music education across vocals, Indian & Western instruments, music theory, production, sound engineering, DJing, and DAW software training.

The goal is to replace fragmented spreadsheets, paper admission forms, manual WhatsApp follow-ups, disconnected calendars, and standalone billing tools with **one centralized, secure, mobile-first web platform & PWA** powered by a single PostgreSQL database and unified admin control plane.

---

## 2. Business Objectives & Measurable Outcomes

| Objective | Product Capability | Target Outcome |
|---|---|---|
| Increase academy admissions & lead conversion | Public SEO website, Demo Booking, CRM pipeline, Online Multi-step Admission | Zero lost enquiries; full source-to-enrollment attribution |
| Eliminate scheduling conflicts | Conflict-checked Batch, Classroom, Faculty, and Studio Room booking engine | 0 overlapping confirmed room/faculty/classroom bookings |
| Tighten fee collection & financial integrity | Installment plans, Razorpay online payments, automated receipts, double-entry accounting | Accurate real-time receivables, zero duplicate payment entries |
| Elevate student & parent experience | Mobile-first Student & Parent Portals, LMS, attendance alerts, digital ID & QR certificates | Self-service access to lessons, progress, fees, and receipts |
| Centralize studio & production profitability | Quotations, milestone project tracking, revisions, expenses, division-wise P&L | Per-project & per-division margin visibility |
| Ensure regulatory & minor data safety | RBAC + RLS, Admin MFA, DPDP Act 2023 minor consent, private buckets, audit trail | Full traceability and zero unauthorized data exposure |

---

## 3. Brand Identity & Experience Goals

| Element | Specification |
|---|---|
| **Brand Name** | BLUE WAVES MUSIC STUDIO |
| **Primary Tagline** | Where Music Comes to Life. |
| **Secondary Tagline** | Create. Record. Learn. Inspire. |
| **Primary Electric Blue** | `#0066FF` |
| **Secondary Cyan Blue** | `#00D4FF` |
| **Midnight Black** | `#080D18` |
| **Deep Navy** | `#06172F` |
| **Pure White** | `#FFFFFF` |
| **Secondary Text** | `#A0AEC0` |
| **Headings** | `Bebas Neue` or `Montserrat` (loaded via `next/font/google`) |
| **Body** | `Poppins` or `Inter` |
| **Public Site Theme** | Premium cinematic dark theme with electric blue lighting & subtle waveform motion |
| **Admin/Portal Theme** | User-selectable Light & Dark themes (persisted per profile) |
| **Audio Policy** | Never autoplay audio without explicit user interaction |
| **Content Integrity** | Zero fabricated achievements, reviews, equipment lists, faculty credentials, or stats |

---

## 4. Target Users & Personas

| Persona | Primary Context | Core Needs |
|---|---|---|
| **Prospective Student / Parent** | Mobile browser (Android/iOS) | Explore courses, listen to portfolio, book free demo, submit admission form, pay fees |
| **Enrolled Student** | Mobile PWA / Laptop | View timetable, attendance, LMS video/audio/PDFs, submit practice recordings, pay installments, view results/ID/certificates |
| **Parent / Guardian** | Mobile browser / PWA | Track one or more linked children's attendance, fees, timetable, faculty feedback & progress |
| **Recording / Production Client** | Desktop / Mobile | Check room availability, request studio booking, approve quotations, track project milestones, download masters, pay invoices |
| **Faculty Member** | Mobile (in classroom) / Laptop | Mark batch attendance fast, upload lessons/assignments, review student submissions, enter exam marks, apply leave, view salary |
| **Sound Engineer** | Desktop / Studio tablet | View assigned recording sessions, equipment checklists, production tasks, upload mixes/masters |
| **Receptionist / Counsellor** | Desktop / Tablet | Log walk-in/phone/WhatsApp enquiries, schedule follow-ups & demo classes, review admission drafts, log studio booking requests |
| **Studio Manager** | Desktop / Tablet | Manage rooms, pricing, maintenance, confirm bookings, manage clients, equipment OUT/IN & damage logs |
| **Academy Admin** | Desktop / Tablet | Review/approve admissions, issue Student IDs, manage courses, syllabus, batches, timetables, faculty, exams, certificates |
| **Accountant** | Desktop | Reconcile fees, Razorpay settlements, expenses, payroll, suppliers, vouchers, GST, trial balance, P&L, balance sheet |
| **Super Admin / Owner** | Desktop / Mobile | Full cross-division oversight, CMS publishing, roles/permissions, audit logs, backups, global configuration |

---

## 5. Product Scope — All 26 Mandatory Modules

All 26 modules are **in scope** (detailed in [04-MODULE-SPECIFICATIONS.md](./04-MODULE-SPECIFICATIONS.md)):

1. **M01:** Website Content Management System (CMS)
2. **M02:** Music Production Services (21 service types)
3. **M03:** Recording Studio Management (11 recording services + multi-room setup)
4. **M04:** Music Academy (19+ configurable courses + 6 DAW software courses)
5. **M05:** Complete Online Student Admission (Sections A–G + approval lifecycle)
6. **M06:** Enquiry and CRM Management
7. **M07:** Student Information Management (unique configurable ID e.g. `BW-2026-0001`)
8. **M08:** Course Management (versioned syllabus & frozen enrollment snapshots)
9. **M09:** Batch and Timetable Management (conflict-checked)
10. **M10:** Attendance Management (students, faculty, staff, studio)
11. **M11:** Fees and Installment Management
12. **M12:** Faculty Management & Faculty Dashboard
13. **M13:** Learning Management System (LMS)
14. **M14:** Examination and Performance Management
15. **M15:** Student ID Cards and Certificates (QR verification)
16. **M16:** Studio Booking Management
17. **M17:** Music Production Project Management
18. **M18:** Client Management & Client Portal
19. **M19:** Equipment and Inventory Management
20. **M20:** Employee and Payroll Management
21. **M21:** Complete Double-Entry Accounting System (3 divisions + consolidated)
22. **M22:** Online Payment Integration (Razorpay)
23. **M23:** Notifications and Communication (WhatsApp Business API, Email, In-app, optional SMS)
24. **M24:** Music Portfolio and Media Management (waveform audio player)
25. **M25:** Reports and Analytics (PDF/Excel/CSV exports)
26. **M26:** Security, Backup and Audit Management

---

## 6. Localization, Device & Platform Requirements

- **Languages:** English (`en-IN`, default) and Hindi (`hi-IN`) across public pages, forms, notifications, and core portal labels. CMS content supports bilingual fields (`_en` / `_hi` JSONB or columns).
- **Currency:** Indian Rupee (`INR` / `₹`), formatted with Indian numbering system (`₹1,25,000.00`).
- **Date & Time:** `DD/MM/YYYY` display format; 12-hour `hh:mm A` or configurable 24-hour time; stored in UTC (`timestamptz`) and presented in `Asia/Kolkata` (IST, UTC+05:30).
- **Devices:** Desktop (1440px+), Laptop (1024px–1439px), Tablet (768px–1023px), Android & iOS mobile browsers (360px–767px).
- **PWA:** Installable web app manifest, branded icons, splash screen, network status banner, offline fallback page, and controlled offline draft queue for attendance & enquiries (no indiscriminate caching of sensitive student documents or financial records).

---

## 7. Non-Functional Requirements Summary

| Category | Requirement |
|---|---|
| **Performance** | Public pages SSR/ISR with LCP < 2.5s on 4G mobile; paginated API queries (default 20–25 rows, max 100) |
| **Security** | RBAC + Postgres RLS on every non-public table; Admin MFA; HMAC webhook checks; zero client-exposed secrets |
| **Data Integrity** | UUID keys, FK constraints, `NUMERIC(12,2)` for money, immutable financial ledgers via reversals/credit notes |
| **Accessibility** | WCAG 2.1 AA contrast, keyboard navigation, ARIA labels, semantic HTML, focus states |
| **SEO** | Server-rendered public routes, sitemap.xml, robots.txt (`Disallow` on private portals), JSON-LD (`MusicSchool`/`LocalBusiness`/`Course`), Open Graph |
| **Scalability** | Architecture supports growth from 100 → 5,000+ students and multiple future branches |
| **Maintainability** | TypeScript strict mode, modular domain structure, Zod schema sharing, automated CI tests & migrations |

---

## 8. Key Assumptions, Constraints & Non-Goals

- **No Automatic Admission Approval:** Submitting the online admission form creates an application in `application_submitted` state; human review is mandatory before confirmation & Student ID issuance.
- **No Unverified Payment Success:** Payments are never marked paid from frontend callbacks alone; server verification and/or Razorpay webhooks drive ledger mutations.
- **No Bulk Spam:** WhatsApp messaging uses only official Business Cloud API and Meta-approved templates with user consent.
- **No Disconnected Micro-Apps:** Public site, portals, CRM, LMS, Studio, Production, ERP, and Accounting share one database and auth identity.
- **Non-Goals (Phase 1–10 v1):** Native iOS/Android App Store binaries (covered via installable PWA), live video conferencing server hosting (uses meeting links such as Google Meet/Zoom), and unapproved automated subscriptions to paid third-party services.
