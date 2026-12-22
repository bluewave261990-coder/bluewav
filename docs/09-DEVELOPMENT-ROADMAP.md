# 09 — Phase-wise Development Roadmap (Phases 0–10)

Every phase ends with a **working increment**, automated verification, and an **Owner Approval Gate** before advancing. Indicative durations assume 1–2 full-time senior engineers / dedicated AI-assisted sprint cadence; actual calendar dates depend on owner review speed and third-party approvals (Razorpay KYC, Meta WhatsApp templates, content/media delivery).

---

## Roadmap Overview

```mermaid
flowchart LR
    P0["P0: Planning"] --> P1["P1: Foundation & Site"]
    P1 --> P2["P2: CRM & Admission"]
    P2 --> P3["P3: Academy MIS"]
    P3 --> P4["P4: Fees & Razorpay"]
    P4 --> P5["P5: LMS & Exams"]
    P5 --> P6["P6: Studio & Production"]
    P6 --> P7["P7: ERP & Accounting"]
    P7 --> P8["P8: Comms & Automation"]
    P8 --> P9["P9: Security & QA"]
    P9 --> P10["P10: Production Launch"]
```

---

## Detailed Phase Breakdown

| Phase | Indicative Effort | Core Deliverables | Exit Criteria / Approval Gate |
|---|---|---|---|
| **Phase 0 — Planning & Approval** | Current | All 13 planning docs (`docs/00`–`13`), PRD, SRS, sitemap, 26 modules, RBAC, DB/ERD, UI plan, architecture, security, QA, cost model, owner questionnaire | **Gate 0:** Written owner sign-off + Section A/B owner inputs |
| **Phase 1 — Foundation & Public Website** | 2–3 weeks | Next.js + TS + Tailwind + shadcn/ui + `next-intl` (EN/HI), brand design system, Supabase core schema (`organizations`, `divisions`, `branches`, RBAC, `audit_logs`), Auth + Admin MFA, R2 integration, CMS (M01), Portfolio Waveform Player (M24), all 29 public SEO pages, PWA shell | **Gate 1:** Live staging site; owner can edit CMS content, publish portfolio tracks & verify mobile dark UI |
| **Phase 2 — Enquiry & Online Admission** | 2 weeks | CRM Enquiries & pipeline (M06), follow-ups, duplicate detection, Demo booking, 7-section multi-step Admission Form (M05), save/resume draft, private document upload, minor DPDP consent, Approval Workflow, atomic Student ID generation (`BW-2026-0001`), Admission PDF & print | **Gate 2:** Tests #1–#4 pass (submit → duplicate check → review/approve → unique ID) |
| **Phase 3 — Academy MIS** | 2–3 weeks | Student Master Profile & bulk import (M07), Course & Versioned Syllabus mgmt (M08), Batches & Timetable with GiST conflict prevention (M09), Mobile Attendance + offline draft queue + correction audit trail (M10), Faculty Master & Faculty Portal base (M12) | **Gate 3:** Tests #5–#7, #13–#14 pass (multi-course, capacity, conflicts, faculty isolation) |
| **Phase 4 — Fees & Online Payments** | 2 weeks | Fee structures, installments, discounts/scholarships, student ledger, offline payment recording, Razorpay test-mode Order API + HMAC webhook idempotency (M11, M22), PDF Receipts (EN + Hindi glyph check), pending/overdue reports, refund/reversal flows | **Gate 4:** Tests #8–#12, #24 (payment part) pass including duplicate webhook replay |
| **Phase 5 — LMS, Exams & Credentials** | 2–3 weeks | Full Student Portal (20 menu items), Faculty Portal completion (15 items), Parent Portal with multi-child linking (11 items), LMS modules/signed private media/submissions/grading (M13), Exams, grades & progress reports (M14), Student ID Cards & QR Certificates + `/verify` (M15) | **Gate 5:** Tests #15–#19, #29 pass (strict RLS isolation & minimal QR exposure) |
| **Phase 6 — Studio & Music Production** | 2–3 weeks | Studio rooms, pricing, maintenance & GiST booking engine (M03, M16), public booking form + temporary holds + advance payment, Clients & Client Portal (M18), Quotations → 15-stage Production Projects, milestones, tasks, revisions, payment-gated master delivery (M02, M17) | **Gate 6:** Tests #20–#22 pass (zero room overlap, quotation conversion, margin tracking) |
| **Phase 7 — ERP, Inventory & Accounting** | 3–4 weeks | Equipment/Inventory OUT/IN, damage, maintenance (M19), Employees, attendance, leaves, payroll & payslip PDF (M20), Double-Entry Accounting across 3 divisions + consolidated: COA, enforced balanced journals, cash/bank books, vouchers, invoices, credit notes, suppliers, purchases, bank reconciliation, GST config, P&L, Trial Balance, Balance Sheet, Cash Flow (M21), full Reports & Analytics exports (M25) | **Gate 7:** Tests #23–#28 pass (journal balance check, reversals, inventory, payroll, reports match DB) |
| **Phase 8 — Automation & Communication** | 1–2 weeks | WhatsApp Business Cloud API integration + Meta templates, Resend transactional email, in-app notifications, optional SMS adapter, all 19 notification events, consent checks, retry queue, `pg_cron` scheduled fee/class/follow-up/maintenance reminders & weekly owner summaries (M23) | **Gate 8:** Test #35 passes; delivery & opt-out logs verified in sandbox |
| **Phase 9 — Security, Performance & QA** | 2 weeks | Full pgTAP RLS suite, Playwright E2E for all 35 acceptance criteria, OWASP & IDOR penetration checklist, rate-limiting verification, Lighthouse mobile/SEO audit, Razorpay live-readiness dry run, Backup & Restore drill into fresh staging DB, UAT with real staff/faculty (M26) | **Gate 9:** All 35 acceptance criteria **PASS**; zero High/Critical vulnerabilities; signed UAT |
| **Phase 10 — Production Deployment & Handover** | 1 week | Purge demo data, configure production Supabase/R2/hosting/domain/SSL/DNS (SPF/DKIM/DMARC), activate live Razorpay (only after owner sign-off), create Super Admin + MFA, configure daily backups & monitoring alerts, deliver manuals (Admin/Student/Faculty/Deployment/Backup) & conduct staff training | **Gate 10:** Live smoke tests green + formal project handover |

**Total Indicative Build Window (Phases 1–10):** ~19–25 weeks (accelerated early launch possible after Phase 4 for Academy Admissions & Fees while Phases 5–8 ship incrementally — pending owner approval).

---

## Optional Go-Live Soft Launch Strategy

To capture revenue and admissions early without dropping any module:
- **Soft Launch A (after Phase 2):** Public site + CRM + Online Admission live.
- **Soft Launch B (after Phase 4):** Academy Batches + Attendance + Razorpay Fee Collection live.
- **Full Launch (after Phase 10):** LMS + Studio + Production + Full ERP/Accounting + Automations live.
