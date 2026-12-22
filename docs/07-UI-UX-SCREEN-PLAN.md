# 07 — Screen-by-Screen UI/UX Plan & Design System

---

## 1. Brand Design System Tokens

| Token | Value | Usage |
|---|---|---|
| `--bw-primary` | `#0066FF` | Primary CTAs, active tabs, electric blue glow accents |
| `--bw-cyan` | `#00D4FF` | Secondary highlights, waveform peaks, subtle hover borders |
| `--bw-midnight` | `#080D18` | Public website primary canvas background |
| `--bw-navy` | `#06172F` | Elevated cards, header glass, dark admin sidebar |
| `--bw-white` | `#FFFFFF` | Primary text on dark, crisp light-admin surfaces |
| `--bw-muted` | `#A0AEC0` | Secondary text, labels, metadata (contrast ≥ 6.5:1 on `#080D18`) |
| `--bw-success` | `#10B981` | Paid, Confirmed, Present, Active, Passed |
| `--bw-warning` | `#F59E0B` | Pending, Partial, Waitlisted, Late, Maintenance Due |
| `--bw-danger` | `#EF4444` | Overdue, Rejected, Absent, Cancelled, Revoked |

**Typography (via `next/font/google`):**
- Headings / Display: `Montserrat` (700/800) with optional `Bebas Neue` strictly for Hero cinematic display banners
- Body / UI / Tables: `Inter` (400/500/600) with `tabular-nums` for all INR currency amounts, dates, IDs & marks
- Hindi / Devanagari fallback: `Noto Sans Devanagari`

**Theme Strategy:**
- **Public Website:** Signature **Dark Cinematic Theme** (`#080D18` / `#06172F` with restrained electric-blue glow).
- **Admin & Staff Dashboards:** **Light + Dark Mode toggle** persisted per user profile. Default Light for long accounting/table sessions or Dark for studio control rooms.

**Motion & Audio Restraint:**
- Subtle electric-blue waveform animation (CSS/SVG/Canvas respecting `prefers-reduced-motion`).
- Framer Motion strictly for smooth page entrance, tab switches, modals, and drawers (no heavy distraction).
- **Never** autoplay audio without explicit click.

---

## 2. Standard Responsive Breakpoints

- Mobile: `360px – 767px` (single column, bottom sticky CTA bar or drawer nav, card-based tables)
- Tablet: `768px – 1023px` (2-column grids, collapsible icon sidebar)
- Laptop: `1024px – 1439px` (full collapsible sidebar, 3–4 KPI cards per row)
- Desktop: `1440px+` (wide financial/timetable matrices, max reading width containers)

---

## 3. Standard CRUD Module Pattern (Applied Across Admin Modules)

Every management screen implements:
- Top bar: Module title + Breadcrumbs + Quick Search + Filter drawer + Export menu (permission-gated) + Primary `+ Create` CTA.
- Data table: Sortable columns, pagination (25/50/100), status pill badges, row actions (`View`, `Edit`, `Approve`, `Archive`), bulk select where safe.
- Mobile view: Responsive stacked cards with primary status & action button.
- Detail Drawer / Page: Tabbed overview + linked history + immutable Audit Log tab.
- Full UX states: Skeleton loaders, meaningful Empty states with CTA, inline field validation errors, confirmation dialogs for destructive/status changes, toast feedback.

---

## 4. Wireframes for Major Screens

### 4.1 Cinematic Public Homepage (`/`)
```text
+-------------------------------------------------------------------+
| [LOGO] BLUE WAVES   Prod | Studio | Academy | Courses | Portfolio |
|                     [EN|हिंदी]  [Login]  [Book Studio]            |
+-------------------------------------------------------------------+
|  ~~~~ subtle electric-blue waveform backdrop / muted video ~~~~   |
|                                                                   |
|        YOUR MUSIC. YOUR DREAM. YOUR WAVES.                        |
|   Professional Music Production, Recording and Music Education.   |
|   [Book Studio] [Join Music Classes] [Book Free Demo] [Listen ▶]  |
+-------------------------------------------------------------------+
|  [ Music Production ]   [ Recording Studio ]   [ Music Academy ]  |
+-------------------------------------------------------------------+
|  About Blue Waves  |  Featured Production Services (6 + See All)  |
+-------------------------------------------------------------------+
|  Recording Studio Rooms & Rates  |  Popular Music Courses Grid    |
+-------------------------------------------------------------------+
|  Featured Portfolio (Mini Waveform Player — Click to Play)        |
+-------------------------------------------------------------------+
|  Artists | Faculty | Facilities | Student Performances            |
+-------------------------------------------------------------------+
|  Upcoming Workshops | Testimonials | Pricing Packages             |
+-------------------------------------------------------------------+
|  Quick Enquiry Form (Name, Phone, Interest, Message -> CRM)       |
+-------------------------------------------------------------------+
|  Footer: Contact | Divisions | Legal Links | Social | Install PWA |
+-------------------------------------------------------------------+
```

### 4.2 Online Multi-Step Admission Form (`/admission`)
```text
+-------------------------------------------------------------------+
| Online Student Admission              [Save Draft]  [EN | हिंदी]  |
| (●) A.Personal → (○) B.Guardian → (○) C.Edu → (○) D.Course →      |
| (○) E.Documents → (○) F.Fees → (○) G.Declaration                  |
+-------------------------------------------------------------------+
| Step Content Card (Clean dark-glass card, single column mobile)   |
|  - Auto age calculation from DOB                                  |
|  - If age < 18 -> Step B locks mandatory + guardian consent       |
|  - Step F shows SERVER-calculated fee breakdown (read-only math)  |
|  - Resume via secure link/OTP if user saves draft                 |
+-------------------------------------------------------------------+
| [← Previous]              Draft auto-saved 2m ago    [Save & Next]|
+-------------------------------------------------------------------+
| On Submit -> Confirmation: APP-2026-0042 | [Download PDF] [Print] |
+-------------------------------------------------------------------+
```

### 4.3 Super Admin Dashboard (`/admin`)
```text
+----------------+--------------------------------------------------+
| BLUE WAVES     | [🔍 Ctrl+K Search] [Branch v] [☀/☾] [🔔] [Avatar]|
| Admin Sidebar  | Quick: [+Admit][+Lead][+Fee][+Attend][+Book][+Exp]|
| (47 items in   +--------------------------------------------------+
|  collapsible   | KPI Row 1 (Real DB values, clickable drilldown): |
|  groups)       | [Students] [Active] [New Adm] [Pending Apps]     |
|                | [Enquiries] [Conv %] [Today Classes] [Attend %]  |
| > Overview     +--------------------------------------------------+
| > CRM & Adm    | KPI Row 2 (Revenue & Ops):                       |
| > Academy      | [Monthly Coll ₹] [Outstanding ₹] [Studio Rev ₹]  |
| > LMS & Exams  | [Prod Rev ₹] [Total Exp ₹] [Net Profit ₹]        |
| > People & HR  +--------------------------------------------------+
| > Fees         | [Revenue vs Expense Chart] | [Division Mix Pie]  |
| > Studio/Prod  +--------------------------------------------------+
| > Inventory    | [Today Studio Bookings]    | [Upcoming Exams/Evt]|
| > Accounting   +--------------------------------------------------+
| > Reports/CMS  | [Maintenance & Salary Alerts] | [Recent Activity]|
+----------------+--------------------------------------------------+
```

### 4.4 Student Dashboard (`/student`, Mobile-First PWA)
```text
+-----------------------------------+
| Blue Waves   [🔔 2]   [Avatar]    |
+-----------------------------------+
| Welcome, <Name>  (BW-2026-0001)   |
| [Active Course Card + Progress %] |
| +---------------+---------------+ |
| | Attendance %  | Pending Fee ₹ | |
| |     92%       |  ₹2,500 [Pay] | |
| +---------------+---------------+ |
| Next Class: Thu 05:00 PM | Room 2 |
| Quick Tiles:                      |
| [Lessons] [Practice] [Timetable]  |
| [Receipts] [ID Card] [Certs]      |
+-----------------------------------+
| Bottom Nav (Mobile):              |
| Home | Learn | Fees | Exams | Me  |
+-----------------------------------+
```

### 4.5 Faculty Mobile Attendance Screen (`/faculty/attendance`)
```text
+-----------------------------------+
| Mark Attendance — Guitar Batch A  |
| Thu 21/12/2026 · 05:00–06:00 PM   |
| [Mark All Present]  [QR Check-in] |
|-----------------------------------|
| Arjun K.  BW-2026-0012  [P][A][L] |
| Meera S.  BW-2026-0015  [P][A][L] |
| Rohan P.  BW-2026-0021  [P][A][L] |
|-----------------------------------|
| Offline Queue: Synced ✓           |
| [ Submit Attendance (12/12) ]     |
+-----------------------------------+
```

### 4.6 Studio Booking & Production Project Views
- **Studio Booking Public (`/book-studio`):** Date picker → Room cards (specs + hourly/half/full-day rates) → Time-slot visual strip (`Available` / `Booked` / `Maintenance`) → Optional Engineer & Gear checklist → Server price estimate → Request/Advance checkout.
- **Admin Studio Calendar (`/admin/studio/bookings`):** Day/Week resource timeline (rows = Studio Rooms, columns = hours), color-coded by status, drag-reschedule blocked if conflict.
- **Production Projects (`/admin/production/projects`):** Toggle between **List View** and **15-Stage Pipeline Board**, with Project Detail tabs: Overview, Milestones & Tasks, Audio/Video Versions & Revisions (`Rev 2 of 3`), Client Feedback, Expenses & Margin, Invoices, Final Delivery Gate.

### 4.7 Public QR Verification (`/verify/[type]/[code]`)
- Minimal, fast, non-indexed card showing Blue Waves Logo, green `✓ VERIFIED` or red `✕ REVOKED` badge, Holder Name, Document/ID Number, Title/Course, Issue Date, Validity. **Zero contact info, DOB, marks, or photos unless required for ID verification.**

### 4.8 Branded PDF Document Templates (All 17)
Admission Application, Admission Confirmation, Student ID Card (CR80 + A4 printable sheet), Fee Receipt (A5/A4 + thermal optional), Payment Statement, Pending Fee Statement, Attendance Report, Progress Report, Exam Result, Course Certificate (Landscape A4 ornate dark-blue/white border + digital signature + QR), Studio Booking Confirmation, Quotation, Tax Invoice (GST ready), Credit Note, Salary Slip, Equipment Issue Receipt, Financial Reports (P&L, Trial Balance, Balance Sheet).
