# 05 — User Role & Permission Matrix (RBAC + RLS)

Every permission is enforced at **three layers**:
1. **PostgreSQL Row Level Security (RLS)** on every operational table.
2. **Server Actions / API Route Guards** verifying role, permission code, branch access, and record ownership.
3. **UI Navigation & Action Controls** hiding unauthorized actions purely for clean UX (never relied upon for security).

---

## 1. Legend — Granular Action Codes

| Code | Meaning |
|---|---|
| `V` | View (`SELECT`) |
| `C` | Create (`INSERT`) |
| `E` | Edit (`UPDATE`) |
| `A` | Approve / Verify / Transition Status |
| `R` | Archive / Deactivate |
| `X` | Export (CSV / Excel / PDF — logged in `audit_logs`) |
| `D` | Delete (restricted; financial & audit rows are **never** hard-deleted) |
| `Own` | Scoped strictly to own record (`user_id = auth.uid()`) |
| `Asgn` | Scoped strictly to assigned courses / batches / sessions / projects |
| `Link` | Scoped strictly to verified linked child/student records |
| `—` | No access |

---

## 2. All 10 Roles Summary

| Role Slug | Display Name | Scope Model | MFA Required? |
|---|---|---|---|
| `super_admin` | Super Admin | All divisions & branches | **Mandatory (TOTP/AAL2)** |
| `academy_admin` | Academy Admin | Assigned branch(es) — Academy division | **Mandatory** |
| `receptionist` | Receptionist | Assigned branch(es) — Front desk | Recommended |
| `accountant` | Accountant | Assigned branch(es) — All divisions' finance | **Mandatory** |
| `faculty` | Faculty | Assigned courses, batches & students only | Recommended |
| `student` | Student | Own profile, enrollments, LMS & fees | Optional |
| `parent_guardian` | Parent / Guardian | Verified linked child(ren) only | Optional |
| `studio_manager` | Studio Manager | Assigned branch(es) — Studio & Production | **Mandatory** |
| `sound_engineer` | Sound Engineer | Assigned sessions & projects only | Recommended |
| `client` | Client | Own bookings, quotations, projects & invoices | Optional |

---

## 3. Complete Permission Matrix (10 Roles × All 26 Modules)

| # | Module | Super Admin | Academy Admin | Receptionist | Accountant | Faculty | Student | Parent / Guardian | Studio Manager | Sound Engineer | Client |
|---:|---|---|---|---|---|---|---|---|---|---|---|
| 01 | **Website CMS** | `VCEARXD` | `VCE` (courses/faculty drafts) | `V` | — | — | — | — | `VCE` (studio/equipment drafts) | — | — |
| 02 | **Music Production Services** | `VCEARXD` | — | `V` | — | — | — | — | `VCEAR` | `V` | `V` (public) |
| 03 | **Recording Studio Mgmt (Rooms/Pricing)** | `VCEARXD` | — | `V` | `V` | — | — | — | `VCEARX` | `V` | `V` (public) |
| 04 | **Music Academy Catalog** | `VCEARXD` | `VCEARX` | `V` | `V` | `V` | `V` | `V` | — | — | — |
| 05 | **Online Student Admission** | `VCEARXD` | `VCEARX` | `VCE` (no approve) | `V` (fees step) | — | `VC` (Own draft) | `VC` (Link minor) | — | — | — |
| 06 | **Enquiry & CRM** | `VCEARXD` | `VCEARX` | `VCEX` | — | — | — | — | `VCE` (studio leads) | — | — |
| 07 | **Student Info Mgmt** | `VCEARXD` | `VCEARX` | `V` (basic contact) | `V` (billing view) | `V` (Asgn limited) | `V` (Own) | `V` (Link) | — | — | — |
| 08 | **Course Mgmt & Syllabus** | `VCEARXD` | `VCEARX` | `V` | `V` | `V` (Asgn) | `V` (Own enrolled) | `V` (Link enrolled) | — | — | — |
| 09 | **Batch & Timetable** | `VCEARXD` | `VCEARX` | `V` | — | `V` (Asgn) | `V` (Own) | `V` (Link) | — | — | — |
| 10 | **Attendance** | `VCEARXD` | `VCEARX` | `VC` (check-in) | `V` (staff payroll) | `VCE` (Asgn) | `V` (Own) | `V` (Link) | `VCE` (studio staff) | `VC` (Own) | — |
| 11 | **Fees & Installments** | `VCEARX`* | `V` (status) / `C` (req discount) | `VC` (collect w/ receipt) | `VCEARX`* | — | `V` (Own) | `V` (Link) | — | — | — |
| 12 | **Faculty Management** | `VCEARXD` | `VCERX` | `V` (schedule) | `V` (salary) | `V` (Own profile/leave) | — | — | — | — | — |
| 13 | **LMS & Submissions** | `VCEARXD` | `VCEARX` | — | — | `VCE` (Asgn) | `V` / `C` (Own submit) | `V` (Link summary) | — | — | — |
| 14 | **Examinations & Results** | `VCEARXD` | `VCEARX` | — | — | `VCE` (Asgn marks) | `V` (Own published) | `V` (Link published) | — | — | — |
| 15 | **ID Cards & Certificates** | `VCEARXD` | `VCEARX` | `V` / `X` (print) | — | `V` (Asgn) | `V` / `X` (Own) | `V` / `X` (Link) | — | — | — |
| 16 | **Studio Bookings** | `VCEARXD` | — | `VCE` (req/hold) | `V` (payments) | — | — | — | `VCEARX` | `V` (Asgn) | `VC` (Own) |
| 17 | **Production Projects** | `VCEARXD` | — | `V` (status) | `V` (expense/rev) | — | — | — | `VCEARX` | `VCE` (Asgn tasks/files) | `V` / `A` (Own review/approve) |
| 18 | **Client Management** | `VCEARXD` | — | `VC` (basic) | `V` (GST/AR) | — | — | — | `VCEARX` | `V` (Asgn name only) | `VE` (Own contact) |
| 19 | **Equipment & Inventory** | `VCEARXD` | `V` (academy instruments) | `V` (availability) | `V` (asset value) | `V` (req issue) | `V` (Own issued) | — | `VCEARX` | `VC` (OUT/IN log, damage) | — |
| 20 | **Employees & Payroll** | `VCEARXD` | `V` (academy attendance/leave) | `V` (Own) | `VCEAX` (no bank leak) | `V` (Own payslip) | — | — | `V` (studio attendance) | `V` (Own payslip) | — |
| 21 | **Double-Entry Accounting** | `VCEARX`* | — | — | `VCEARX`* | — | — | — | — | — | — |
| 22 | **Online Payments (Razorpay)** | `VCAX`* | `V` (Own div) | `V` (collect link) | `VCAX`* | — | `C` / `V` (Own) | `C` / `V` (Link) | `V` (booking adv) | — | `C` / `V` (Own invoice) |
| 23 | **Notifications & Comms** | `VCEARXD` | `VCE` (academy) | `VC` (follow-ups) | `VC` (fee reminders) | `VC` (Asgn msg) | `V` (Own prefs) | `V` (Own prefs) | `VC` (studio alerts) | `V` (Own) | `V` (Own) |
| 24 | **Music Portfolio & Media** | `VCEARXD` | `V` | `V` | — | `V` | `V` (public) | `V` (public) | `VCE` (draft upload) | `VC` (draft) | `V` (public) |
| 25 | **Reports & Analytics** | `VX` (all) | `VX` (academy) | `V` (leads/daily) | `VX` (finance) | `V` (Asgn) | — | — | `VX` (studio/prod) | — | — |
| 26 | **Security, Backup & Audit** | `VCEARX` (immutable logs) | — | — | `V` (finance audit) | — | — | — | — | — | — |

> **\* Accounting Immutability Rule:** No role—including `super_admin` and `accountant`—can hard-delete (`D`) finalized payments, posted journal entries, issued receipts, or `audit_logs`. Adjustments strictly require linked reversal/credit-note entries with mandatory reason and approver attribution.

---

## 4. Multi-Role Support & Branch Scoping

- Users may hold multiple roles via `user_roles` (e.g., a Faculty member who is also a Sound Engineer) and receive the **union** of granted permissions.
- Staff/Admin access is additionally intersected with `user_branch_access(user_id, branch_id)` so expanding to a second city/studio later isolates restricted records automatically.
- `faculty` cannot query sensitive columns like student family income, private ID documents, or other faculty salaries.
- `parent_guardian` access requires `student_guardians.is_verified = true` **and** `can_view_portal = true`.
- `employee.bank_account_number` and sensitive KYC files are restricted strictly to `super_admin` and authorized `accountant` permissions via column-restricted views/RPCs.

---

## 5. Implementation Pattern (Permission Keys)

Permissions are stored as normalized strings: `<module>.<action>` (e.g., `admissions.approve`, `fees.collect`, `journal_entries.post`, `studio_bookings.confirm`, `reports.export`, `audit_logs.view`).  
A Postgres helper function `public.has_permission(p_code text, p_branch_id uuid)` evaluates permissions efficiently inside RLS policies using `(select auth.uid())`.
