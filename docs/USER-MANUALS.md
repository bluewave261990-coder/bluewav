# Blue Waves Music Studio — User Manuals (Admin, Faculty, Student, Parent & Client)

---

## 1. Super Admin & Staff Manual (`/admin`)
- **Theme & Navigation:** Use the top-right **Light / Dark** toggle (persisted per browser). Filter the **47-item collapsible sidebar** quickly with the sidebar search box.
- **Website CMS (`/admin/cms`):** Edit public pages, legal policies, courses, services, studio rooms, portfolio tracks, gallery, events, and blog posts. Only `published` records with explicit publication consent appear publicly.
- **CRM & Enquiries (`/admin/cms/enquiries` & `/admin/crm/demos`):** Track walk-in/phone/WhatsApp/web leads and click **→ Admission** to pre-fill the Online Admission Wizard directly.
- **Online Admissions (`/admin/admissions`):** Review Sections A–G, watch for **Minor** (DPDP `<18`) and **Dup** warning badges, apply workflow transitions step-by-step, configure fees, assign batch/faculty, and click **Generate Unique Student ID** (`BW-YYYY-XXXX`).
- **Fees & Receipts (`/admin/fees`, `/admin/installments`, `/admin/receipts`):** Collect offline payments, print branded receipts (`Print / PDF`), and record refunds strictly via linked reversal entries (finalized payments are immutable).
- **Studio & Production (`/admin/studio/bookings`, `/admin/production/projects`):** Confirm room bookings only when GiST conflict checks pass; convert approved quotations into 15-stage production projects tracking revisions and profit margin.
- **Accounting, Inventory & Payroll (`/admin/accounting`, `/admin/inventory/equipment`, `/admin/payroll`, `/admin/reports`):** Post balanced double-entry journals (`debit = credit`), log equipment OUT/IN, run monthly/per-class payroll, and export audited CSV reports.
- **MFA Requirement:** Enable TOTP Multi-Factor Authentication for `super_admin`, `academy_admin`, `accountant`, and `studio_manager`.

---

## 2. Faculty Manual (`/faculty-portal`)
- Sign in via `/login` and open **Faculty Dashboard** (`/faculty-portal`).
- **Mobile Attendance (`/faculty-portal/attendance`):** Tap **Mark All Present**, toggle exceptions (`P`/`A`/`L`/`LV`), and submit. If internet drops in class, drafts save safely offline and sync automatically with deduplication UUIDs when reconnected.
- **Privacy Rule:** You will only see batches, sessions, and students assigned to you. Corrections to submitted attendance require a written reason recorded permanently in `attendance_corrections`.

---

## 3. Student Manual (`/student`)
- Sign in via `/login` after your account is activated post-admission.
- **My Fees & Receipts (`/student/fees`):** View fee plans, upcoming installment due dates, balances, and download/print finalized receipts.
- **Learning & Credentials:** Access enrolled course materials (signed URLs only — never share private links), submit practice recordings, view published exam results, and share your QR verification link (`/verify/certificate/<code>`) for certificates.

---

## 4. Parent / Guardian Manual (`/parent`)
- Sign in with your verified guardian account to view linked children (supports multiple children under one login).
- Only verified guardian links (`is_verified = true` + `can_view_portal = true`) grant access to attendance, fee status, timetable, and published exam results.

---

## 5. Recording / Production Client Manual (`/client`)
- Sign in to inspect your own studio bookings, quotations, production project stage updates, invoices, and payment-gated final master deliveries.
