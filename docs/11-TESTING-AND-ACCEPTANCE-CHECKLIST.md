# 11 — Testing Strategy & Mandatory Acceptance Checklist

No module may be marked **Complete** until all corresponding automated & manual acceptance checks pass.

---

## 1. Multi-Layer Testing Strategy

| Layer | Tooling | Scope |
|---|---|---|
| **Static Analysis** | TypeScript (`strict`), ESLint, Prettier, `gitleaks` | Type safety, lint hygiene, zero leaked secrets |
| **Unit Tests** | **Vitest** | Server fee calculation, GST (CGST/SGST/IGST), installment splitting, payroll formulas, double-entry journal builders, age/minor check, ID formatters, CSV formula escaping |
| **Database & RLS Tests** | **pgTAP** (via Supabase CLI) | RLS isolation across all 10 roles, branch isolation, exclusion constraints (overlapping room/faculty/classroom), balanced journal trigger, immutability of posted ledgers, atomic ID sequences |
| **Integration Tests** | Vitest + local Supabase / Razorpay Test Mode | Webhook HMAC validation, duplicate webhook replay, PDF generation (EN + Hindi), signed R2 URL expiry, notification opt-out & retry |
| **End-to-End (E2E)** | **Playwright** (Desktop + Mobile viewport) | Full user journeys covering all 35 mandatory acceptance criteria below |
| **Performance & SEO** | **Lighthouse CI**, `k6` basic load | LCP ≤ 2.5s on mobile, sitemap/robots/JSON-LD, pagination under 5,000 synthetic students |
| **Security & DR** | OWASP ZAP baseline + manual IDOR check + Restore Drill | Auth/MFA bypass checks, file upload rejection (`.exe`/`.svg`), staging DB restore drill |

---

## 2. All 35 Mandatory Acceptance Criteria Traceability Matrix

| # | Mandatory Acceptance Test (Master Prompt §47) | Module(s) | Test Layer | Expected Verification Outcome | Status |
|---:|---|---|---|---|---|
| 1 | Visitor can submit an online admission application | M05 | E2E | Form A–G submits, assigns `APP-YYYY-XXXX`, status = `application_submitted`, DB rows + consents saved | ⬜ |
| 2 | Administrator can review and approve the application | M05 | E2E | Admin moves status through lifecycle; `admission_status_history` records every transition + actor | ⬜ |
| 3 | Duplicate admissions are detected | M05 | Int / E2E | Matching normalized phone + DOB / email flags `potential_duplicate_of` & alerts reviewer | ⬜ |
| 4 | Unique student ID is generated | M05, M07 | pgTAP / Int | Concurrent approvals produce unique sequential IDs (e.g., `BW-2026-0001`, `BW-2026-0002`) | ⬜ |
| 5 | Student can be assigned multiple courses | M07, M08 | Int / E2E | Single `student_id` holds 2+ active `enrollments` with independent fee/syllabus snapshots | ⬜ |
| 6 | Batch capacity is enforced | M09 | pgTAP | Attempting enrollment beyond `max_capacity` under concurrency fails atomically with clear error | ⬜ |
| 7 | Faculty & classroom scheduling conflicts are prevented | M09 | pgTAP | GiST exclusion constraint rejects overlapping `class_sessions` for same faculty or classroom | ⬜ |
| 8 | Fees are calculated correctly | M11 | Unit / Int | Course + extras − discount − scholarship + GST computed strictly on server; tampered client total ignored | ⬜ |
| 9 | Partial payments and installments work correctly | M11 | Int / E2E | Partial payment allocates cleanly; remaining installment balance updates accurately | ⬜ |
| 10 | Verified payments generate receipts | M11, M22 | Int / E2E | Captured Razorpay/offline payment emits unique receipt number, PDF, and balanced journal | ⬜ |
| 11 | Duplicate payment webhooks do not create duplicate transactions | M22 | Int | Replaying identical Razorpay webhook payload returns HTTP 200; single `payments` & `receipts` row exists | ⬜ |
| 12 | Outstanding fees are calculated correctly | M11, M25 | Unit / Int | Total payable − verified payments + refunds/credit notes matches ledger & overdue report | ⬜ |
| 13 | Faculty can mark attendance for assigned batches | M10, M12 | E2E | Mobile UI saves batch attendance; "Mark All Present" & offline draft sync deduplicate cleanly | ⬜ |
| 14 | Unauthorized faculty cannot access unrelated student records | M12, M26 | pgTAP | Querying unassigned batch/student returns 0 rows / HTTP 403 | ⬜ |
| 15 | Students cannot access another student's records | M07, M26 | pgTAP | Direct UUID fetch of another student's profile, fees, LMS submissions or receipt returns empty/403 | ⬜ |
| 16 | Parents can access only authorized linked children | M26 | pgTAP | Unverified or unlinked `student_id` denied; verified multi-child parent sees strictly linked children | ⬜ |
| 17 | LMS content access is restricted appropriately | M13 | Int / E2E | Non-enrolled user denied signed R2 URL; enrolled student gets short-TTL playable URL | ⬜ |
| 18 | Examination results are calculated correctly | M14 | Unit / Int | Server computes percentage, grade band, pass/fail, and progress report PDF from configured rules | ⬜ |
| 19 | Certificates are generated with unique verification numbers | M15 | Int / E2E | Unique cert number + QR generated; `/verify/certificate/[code]` returns minimal info + `valid`/`revoked` | ⬜ |
| 20 | Studio bookings cannot overlap | M16 | pgTAP | GiST exclusion prevents overlapping confirmed/active-hold room bookings; expired holds auto-release | ⬜ |
| 21 | Project quotations can be converted into approved projects | M17 | E2E | Approved quotation atomically spawns `production_projects`, milestones, revision cap & payment terms | ⬜ |
| 22 | Project income and expenses are tracked correctly | M17, M21 | Int | Revenue − actual expenses equals project profit/loss in both project view & accounting report | ⬜ |
| 23 | Financial journal entries remain balanced | M21 | pgTAP | Unbalanced `journal_entries` rejected at commit by `CONSTRAINT TRIGGER` (`debit != credit`) | ⬜ |
| 24 | Refunds and adjustments preserve transaction history | M11, M21 | pgTAP | Hard `UPDATE`/`DELETE` on finalized payments/journals fails; reversal/credit note preserves originals | ⬜ |
| 25 | Inventory OUT and IN transactions work correctly | M19 | Int / E2E | Checkout marks item issued; return logs condition/damage & restores availability | ⬜ |
| 26 | Payroll calculations are validated | M20 | Unit / Int | Monthly, per-class faculty, and per-session engineer pay + advances/deductions reconcile to payslip & journal | ⬜ |
| 27 | Reports match database records | M25 | Int | Dashboard KPIs & exported reports match independent SQL reconciliation queries to the paisa | ⬜ |
| 28 | PDF documents generate correctly | M05–M21 | Int | All 17 PDF templates render cleanly (A4/receipt), INR `₹` symbol, Devanagari text, logo & QR | ⬜ |
| 29 | Private file URLs are protected | M26 | Int | Direct unauthenticated R2 access returns 403; expired signed URL returns 403 | ⬜ |
| 30 | Database security policies prevent unauthorized access | M26 | pgTAP | Automated check verifies RLS enabled on 100% of `public` tables + no anon leaks | ⬜ |
| 31 | Website content can be updated through CMS | M01 | E2E | Draft → Preview → Publish reflects on live public route; Unpublish removes it immediately | ⬜ |
| 32 | Mobile layouts function correctly | All | E2E | Playwright tests at `375×812` & `768×1024`: no horizontal overflow, accessible touch targets | ⬜ |
| 33 | Backup and restoration procedures are tested | M26 | Manual DR | Fresh staging restore verified: row counts, latest receipts & journal balance match 100% | ⬜ |
| 34 | Error handling works without exposing sensitive data | M26 | Int | Forced DB/API/upload failures return friendly errors + correlation ID; zero SQL/stack/env leaks | ⬜ |
| 35 | Notifications respect consent and configuration | M23 | Int | Opted-out user skipped for promotional templates; disabled channel skips cleanly & logs reason | ⬜ |
