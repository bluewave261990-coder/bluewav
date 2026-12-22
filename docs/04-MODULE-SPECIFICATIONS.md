# 04 — All 26 Module Specifications

Every module from the Master Development Prompt (Modules 01–26) is specified below with zero omissions.

---

### Module 01 — Website Content Management System (CMS)
- **Managed Entities:** Logo, brand color tokens (CSS variable overrides within safe contrast guardrails), homepage banners, hero images/videos, page titles & descriptions, About Us, Mission & Vision, founder profiles, service descriptions, course info, faculty profiles, artist profiles, studio facilities, gallery, music portfolio, video portfolio, testimonials, events, blog posts, pricing packages, contact details, social media links, SEO metadata, footer, legal pages (Privacy, Terms, Refund).
- **Workflow States:** `draft` → `preview` (signed preview route) → `published` → `unpublished` → `archived`.
- **Media:** Image optimization metadata, categorization tags, alt text (EN/HI), public R2 bucket storage.
- **Rule:** Public pages query only `status = 'published'` records; zero fabricated defaults.

### Module 02 — Music Production Services
- **All 21 Service Pages:** Original Song Production, Music Composition, Music Arrangement, Lyrics Writing, Beat Production, Background Music, Film Scoring, Sound Design, Mixing, Mastering, Vocal Production, Devotional Music Production, Cover Song Production, Karaoke Track Creation, Commercial Jingles, Instrumental Music, Music Programming, Audio Editing, Audio Restoration, Remix Production, Album Production.
- **Fields per Service:** Name, slug, description (EN/HI), thumbnail, sample audio URL, sample video URL, estimated duration, starting price or "Request Quotation" flag, inclusions list, enquiry CTA, booking request CTA, `is_active` toggle.
- **Rule:** Only services marked active by owner appear publicly.

### Module 03 — Recording Studio Management
- **All 11 Recording Services:** Vocal Recording, Instrument Recording, Multitrack Recording, Voice-over Recording, Dubbing, Podcast Recording, Audiobook Recording, Band Recording, Live Music Recording, Audio Editing, Mixing and Mastering.
- **Multi-Room Management:** Room name, description, available equipment links (from M19), max capacity, hourly price, half-day price, full-day price, operating hours, maintenance schedule windows, availability calendar, default/assigned sound engineer.

### Module 04 — Music Academy
- **Configurable Instruments/Vocal Courses (19):** Vocal and Singing, Hindustani Classical Music, Bollywood Singing, Western Singing, Voice Training, Acoustic Guitar, Electric Guitar, Bass Guitar, Keyboard, Piano, Drums, Tabla, Harmonium, Music Theory, Music Composition, Music Production, Sound Engineering, Mixing and Mastering, DJ and Electronic Music.
- **Configurable DAW Software Courses (6):** FL Studio, Logic Pro, Ableton Live, Pro Tools, Cubase, Adobe Audition.
- **Extensibility:** Admin creates unlimited `course_categories`, `courses`, and software tracks purely via UI/DB with zero code changes.

### Module 05 — Complete Online Student Admission
- **Multi-Step Form Sections:**
  - **Section A (Personal):** Full name, photo, DOB, auto-calculated age, gender (optional), mobile, alternate mobile, email, residential address, city, state, PIN code, country.
  - **Section B (Parent/Guardian — mandatory if age < 18):** Name, relationship, mobile, alternate phone, email, emergency contact, verifiable guardian consent.
  - **Section C (Educational):** School/college (optional), qualification (optional), occupation (optional), previous music training, experience, existing instruments, learning objectives.
  - **Section D (Course Selection):** Category, course(s) — multi-select, level (`beginner`/`intermediate`/`advanced`), duration, mode (`online`/`offline`/`hybrid`), class format (`group`/`personal`), preferred faculty, batch, days, timing, expected joining date.
  - **Section E (Documents):** Student photo, previous music certificate (optional), guardian consent doc (where required), ID doc (optional, only when genuinely necessary; **no Aadhaar required by default**), configurable custom doc types. File type & size validation; stored in private bucket.
  - **Section F (Fees & Payment):** Course fees, admission fee, registration fee, discount, scholarship, installment preference, payment method, initial payment, remaining balance (**computed & validated server-side**).
  - **Section G (Declaration):** Accuracy check, academy rules, privacy policy, terms acceptance, guardian consent (minors), optional photo/video publication consent, digital acknowledgement, submission date.
- **Features:** Progress indicator, required validation, save draft, secure resume via signed link/OTP, mobile-first layout, duplicate detection, unique application reference number (`APP-2026-XXXX`), confirmation screen, PDF generation, print view, admin & student notifications.
- **Workflow:** `draft` → `application_submitted` → `under_review` → `demo_class_scheduled` → `counselling_completed` → `approved` → `fees_pending` → `admission_confirmed` → `student_id_generated` → `batch_assigned` → `student_account_activated` (+ `on_hold`, `rejected`, `cancelled`, `waitlisted`).
- **Admin Actions:** View, authorized edit, verify docs, internal notes, approve/reject, assign course/batch/faculty, configure fees, record initial payment, generate receipt & confirmation letter, activate login, export records. Full immutable status history.

### Module 06 — Enquiry and CRM Management
- **Sources:** Website, WhatsApp, Telephone, Walk-in, Instagram, Facebook, Referral, Workshop, Other.
- **Fields:** Enquiry ID, name, mobile, email, interested course/service, source, preferred timing, assigned counsellor, enquiry date, follow-up date, counselling notes, demo class status, expected joining date, conversion status.
- **Pipeline:** `new_enquiry` → `contacted` → `interested` → `demo_scheduled` → `demo_completed` → `follow_up_required` → `admission_confirmed` | `not_interested` | `closed`.
- **Capabilities:** Follow-up reminders, lead assignment, duplicate lead detection, communication history, conversion reports, source analysis, 1-click conversion from enquiry → admission application.

### Module 07 — Student Information Management
- **Student ID:** Unique, configurable format & prefix (e.g., `BW-2026-0001`).
- **Profile Sections:** Personal info, photo, guardian links, admission history, multiple course enrollments, batch history, faculty details, fee ledger, payment history, attendance, documents, assignments, exam results, progress reports, certificates, communication history, internal admin notes, account status.
- **Statuses:** `active`, `inactive`, `on_hold`, `course_completed`, `dropout`, `transferred`, `archived`.
- **Features:** Search, multi-filter, sort, CSV bulk import (validated preview before commit), authorized export. Financial records are **never** deleted when a student becomes inactive.

### Module 08 — Course Management
- **Fields:** Course ID, name, category, description, thumbnail, level, duration, total sessions, session duration, learning mode, syllabus, learning objectives, required instruments, assigned faculty, admission fee, monthly fee, full course fee, installment plans, assessment criteria, certificate eligibility, availability, max capacity.
- **Structure & Versioning:** Module-wise → lesson-wise structure; course duplication; version management (`course_versions`). Existing enrollments retain agreed fee & syllabus snapshot unless explicitly amended.

### Module 09 — Batch and Timetable Management
- **Fields:** Batch ID, name, course, faculty, classroom, start/end date, class days, start/end time, max capacity, live student count, status.
- **Features:** Weekly timetable, monthly calendar, faculty/student timetable views, classroom allocation, batch transfer (with history), batch merging, cancel/reschedule class, makeup classes, extra classes, holiday calendar, conflict detection (DB exclusion constraint + UI warning).

### Module 10 — Attendance Management
- **Subjects:** Students, faculty, employees, studio staff.
- **Statuses:** `present`, `absent`, `late`, `leave`, `holiday`, `makeup_class`, `cancelled_class`.
- **Features:** Mobile fast-marking UI, "Mark All Present", individual marking, batch-wise & session-wise views, correction with mandatory reason + approval flow, daily/monthly/annual reports, attendance %, low-attendance alerts, parent notifications, optional QR-based session check-in, full correction audit trail.

### Module 11 — Fees and Installment Management
- **Fee Types:** Admission, registration, monthly, quarterly, annual, complete course, personal class, group class, workshop, examination, certificate, instrument rental, configurable custom charges.
- **Calculation Fields:** Original amount, additional charges, discount, scholarship, applicable tax/GST, total payable, amount received, outstanding balance, advance credit, refund amount.
- **Payment Modes:** Cash, UPI, Card, Bank Transfer, Online Payment Gateway (Razorpay), Cheque.
- **Features:** Flexible installment plans, auto unique receipt number, printable PDF receipt, partial & advance payments, pending/overdue reports, due-date reminders, student-wise ledger, batch-wise collection, daily cash & monthly collection reports, discount approval workflow, refund management, reconciliation. Finalized payments cannot be deleted/edited — only adjusted/reversed/credited.

### Module 12 — Faculty Management
- **Fields:** Faculty ID, full name, photo, contact info, qualification, music specialization, experience, joining date, employment type, assigned courses & batches, availability, attendance, leave records, salary structure, per-class rate, per-hour rate, incentives, advance salary, performance feedback, documents, active status.
- **Security:** Separate Faculty Dashboard scoped strictly via RLS to assigned courses, batches, and authorized student records.

### Module 13 — Learning Management System (LMS)
- **Content Types:** Course modules, video lessons, audio lessons, music notes, PDF study material, practice tracks, instrument tutorials, downloadable assignments, recorded classes, live class meeting links, practice schedules.
- **Interactions:** Lesson completion tracking, course progress %, student submissions (audio recordings, video performances, written assignments, practice reports), faculty grading & feedback, student feedback.
- **Access Control:** Enrollment-gated & policy-gated; private R2/Storage signed URLs only (never public raw links).

### Module 14 — Examination and Performance Management
- **Exam Types:** Practical, music theory, vocal assessment, instrument assessment, rhythm test, assignment evaluation, monthly performance review, final examination.
- **Config:** Name, course, batch, exam date, max marks, passing marks, assessment criteria, grade system, assigned examiner.
- **Records:** Marks, grades, pass/fail, faculty comments, improvement suggestions, retest records, result publication toggle, printable progress report PDF.

### Module 15 — Student ID Cards and Certificates
- **ID Card:** Blue Waves branding, photo, name, Student ID, course, batch, admission date, validity, QR verification code.
- **Certificates:** Admission confirmation letter, bonafide certificate, course completion certificate, workshop participation certificate, achievement certificate.
- **Features:** PDF download, print layout, reusable templates, unique certificate number, authorized digital signature image, QR code pointing to `/verify/[type]/[code]`, issue date, revocation & reissue tracking. Public verification shows minimal safe fields only.

### Module 16 — Studio Booking Management
- **Public Request Form:** Client name, mobile, email, service type, preferred room, date, start time, duration, artist count, project description, equipment needs, sound engineer toggle, estimated price, advance payment, special instructions.
- **Statuses:** `requested`, `pending_approval`, `payment_pending`, `confirmed`, `in_progress`, `completed`, `cancelled`, `rescheduled`, `no_show`.
- **Features:** Real-time availability from confirmed/active holds, studio calendar, DB-level conflict prevention, temporary holds with expiry, advance payment integration, confirmation notifications, cancellation/reschedule refund calculation, booking invoice PDF, daily studio utilization report.

### Module 17 — Music Production Project Management
- **Categories:** Songs, Albums, Music Videos, Film Music, Background Music, Commercial Jingles, Podcasts, Voice-over, Devotional Music.
- **Fields:** Project ID, name, client, category, description, reference links, assigned producer/composer/sound engineer/artists, start date, deadline, quotation amount, advance & remaining payment, estimated vs actual expenses, status.
- **Workflow (15 stages):** Enquiry → Quotation → Client Approval → Advance Payment → Composition → Arrangement → Recording → Editing → Mixing → Mastering → Client Review → Revisions → Final Approval → Delivery → Project Closure.
- **Features:** Milestones, task board, deadline tracking, revision count vs configurable limit, client feedback, file version history, internal notes, expense tracking, profit calculation, secure delivery bucket (payment-gated), final invoice.

### Module 18 — Client Management
- **Fields:** Client ID, name, company, contact info, billing address, GSTIN (optional), project/booking/quotation/invoice/payment histories, outstanding balance, communication history, feedback, internal notes.
- **Client Portal:** Optional authenticated view limited strictly to own bookings, quotations, project status, invoices, payments, and authorized deliveries.

### Module 19 — Equipment and Inventory Management
- **Categories:** Microphones, audio interfaces, studio monitors, headphones, MIDI controllers, keyboards, guitars, drums, tabla, harmonium, mixing consoles, computers, cables, stands, accessories, software licenses.
- **Asset Fields:** Asset ID, name, category, brand, model, serial number, purchase date & cost, supplier, warranty, assigned location, condition, availability, maintenance history.
- **Transactions:** Equipment OUT/IN checkout & return, employee assignment, student instrument issue, damage reports, repair logs, maintenance reminders, asset valuation, stock adjustments, inventory reports.

### Module 20 — Employee and Payroll Management
- **Profile Fields:** Employee ID, name, contact, designation, department, joining date, employment type, salary, encrypted/restricted bank details, attendance, leave, overtime, incentives, advance salary, deductions.
- **Payroll:** Monthly salaried, per-class faculty pay, per-session sound engineer pay, automated calculation preview, approval workflow, payment history, payslip PDF, salary outstanding, expense reimbursements, statutory deduction placeholders (PF/ESI/PT/TDS configurable where applicable).

### Module 21 — Complete Double-Entry Accounting System
- **Divisions / Cost Centers:** Music Academy, Music Production, Recording Studio (+ Consolidated view).
- **Income Categories:** Admission, monthly, course fees; recording charges; music production; mixing/mastering; studio rental; workshop income; other.
- **Expense Categories:** Faculty salary, employee salary, studio rent, electricity, internet, software subscriptions, equipment purchase/maintenance, marketing, artist payments, project expenses, other.
- **Features:** Chart of accounts, enforced double-entry journals, cash book, bank book, general ledger, journal entries, payment/receipt vouchers, sales invoices, purchase records, suppliers, AR, AP, advance payments, credit notes, refunds, bank reconciliation, trial balance, P&L, balance sheet, cash flow statement, financial year management (April–March India FY), division & project profitability, configurable GST (CGST/SGST/IGST), duplicate-entry guard, reversal/adjustment-only corrections, Excel/CSV/PDF exports.

### Module 22 — Online Payment Integration (Razorpay)
- **Flows:** Admission payments, monthly/installment fees, studio booking advances, production project payments, workshop registrations.
- **Security:** Server-side Order API creation, server signature check, webhook HMAC-SHA256 validation, idempotent `event_id` deduplication, failure handling, refund API tracking, settlement reconciliation, auto receipt PDF on verified capture. Sandbox/Test mode during dev; Live only after owner approval & KYC.

### Module 23 — Notifications and Communication
- **Channels:** Official WhatsApp Business Cloud API (Meta-approved templates), Email (Resend), In-app notifications, optional SMS adapter.
- **All 19 Events:** New enquiry, admission submitted, admission approved, admission rejected, fee received, upcoming due date, overdue fees, class reminder, cancellation, rescheduling, student absence, exam schedule, result published, certificate issued, studio booking confirmation, project deadline, project completion, equipment maintenance, employee salary notification.
- **Controls:** Editable bilingual templates, per-user channel preferences, consent opt-in/out logs, scheduling, delivery logs, failed logs, retry queue.

### Module 24 — Music Portfolio and Media Management
- **Categories (9):** Original Songs, Cover Songs, Devotional Music, Film Music, Instrumental Music, Commercial Jingles, Student Performances, Music Videos, Studio Sessions.
- **Audio Player:** Play/pause, seek, volume, next/prev, playlist queue, waveform rendering (`wavesurfer.js` or precomputed peaks), track artwork, title, artist, duration, credits. No autoplay.
- **Embeds & Separation:** YouTube/Spotify embeds, upload optimization, categorization, publish controls. Private student submissions & client masters live in strictly separated private buckets.

### Module 25 — Reports and Analytics
- **Admission Reports:** Daily/monthly/annual, course-wise, enquiry conversion, source analysis, active/inactive.
- **Student Reports:** Master list, batch-wise, attendance, progress, exams, completions, dropouts.
- **Financial Reports:** Daily/monthly collection, pending fees, installment due, refunds, income & expenses, P&L, annual turnover, cash & bank balances, AR outstanding.
- **Studio Reports:** Bookings, occupancy, hourly utilization, engineer utilization, booking revenue, cancellations.
- **Production Reports:** Active/completed/pending projects, expenses, revenue, profitability, client outstanding.
- **Employee Reports:** Faculty & employee attendance, salary, payroll outstanding, faculty workload.
- **UX:** Date range, course, batch, branch & division filters; authorized PDF/Excel (`.xlsx`)/CSV exports (all logged in `audit_logs`).

### Module 26 — Security, Backup and Audit Management
- **Controls:** Supabase Auth, RBAC + RLS, server-side authz, strong password policy, Admin MFA (TOTP/AAL2), reset, session expiry, login rate limiting, Zod validation, secure file upload & signed URLs, private buckets, API protection, automated daily DB backups + documented restore drill, error monitoring, data export, retention policy, deactivation & authorized deletion.
- **Audit Events:** Admission changes, student record changes, attendance corrections, fee adjustments, payments, refunds, role changes, sensitive document access, financial transactions, data exports, record deletion/archival. **Never log passwords, tokens, keys, or unnecessary PII.**
