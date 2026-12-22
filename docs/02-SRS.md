# 02 — Software Requirements Specification (SRS)

**System:** Blue Waves Music Studio Platform  
**Standard:** Structured after IEEE 830 / ISO 29148  
**Version:** 1.0 (Phase 0 Draft)

---

## 1. System Overview & Context

The system is a centralized web and Progressive Web App (PWA) platform backed by a single PostgreSQL database (Supabase). It exposes:
- A server-rendered, SEO-optimized **Public Website** (English & Hindi).
- Role-scoped **Authenticated Portals**: Admin/Staff Panel (Super Admin, Academy Admin, Receptionist, Accountant, Studio Manager, Sound Engineer), Faculty Portal, Student Portal, Parent/Guardian Portal, and Client Portal.
- A minimal-exposure **Public Verification Endpoint** for Student ID cards and Certificates via QR code.
- Secure **Server API Route Handlers / Server Actions** for payments, webhooks, PDF generation, notifications, file signing, and transactional ERP/accounting operations.

---

## 2. External Interface Specifications

| Interface | Protocol / Format | Direction | Authentication / Security | Failure / Retry Behavior |
|---|---|---|---|---|
| **Supabase PostgreSQL & Auth** | PostgREST / PgBouncer / JWT | Bidirectional | User JWT (RLS enforced); Service Role **server-only** for webhooks/cron | Connection pooling; explicit Postgres error mapping without leaking SQL |
| **Cloudflare R2 (Media & Private Docs)** | S3-compatible REST API | Bidirectional | Server-generated presigned PUT/GET URLs (short TTL: 5–15 min for private reads) | Resumable multipart upload for audio/video; DB stores metadata only |
| **Razorpay Payment Gateway** | REST API + Webhooks (JSON) | Bidirectional | Server Basic Auth (`KEY_ID:KEY_SECRET`); Webhook `X-Razorpay-Signature` HMAC-SHA256 | Idempotent `payment_webhook_events(event_id UNIQUE)`; replay-safe state machine |
| **WhatsApp Business Cloud API** | Meta Graph REST API | Outbound + Delivery Webhooks | System User Bearer Token (env only); Webhook signature verification | Template-only sends; opt-in check; exponential backoff retry (max 3) + DLQ log |
| **Email Service (Resend)** | REST API | Outbound + Bounce Webhooks | API Key (env only); SPF/DKIM/DMARC domain verification | Delivery logging; retry on 429/5xx; fallback notification in-app |
| **YouTube / Spotify Embeds** | Privacy-enhanced HTTPS `<iframe>` | Inbound display | `youtube-nocookie.com` & official Spotify embed URL allowlist | Graceful fallback card if blocked/offline |
| **PDF & QR Renderer** | Server-side PDF engine (`@react-pdf/renderer` or headless Chromium if complex Devanagari/Hindi shaping required) | Server generation | Authorized route verifying ownership/permission | Store generated immutable PDFs (receipts/certificates) in private R2 bucket |
| **PWA Service Worker** | HTTPS + Cache API + IndexedDB | Client browser | Never cache `/api/*`, signed URLs, PII docs, or ledger pages | Background sync for queued attendance/enquiry drafts with client UUID idempotency key |

> [!NOTE]
> **Devanagari / Hindi PDF Rendering Consideration:** Standard `@react-pdf/renderer` fonts can require custom font embedding and careful HarfBuzz shaping for complex Hindi conjuncts. We will validate Hindi glyph rendering (Noto Sans Devanagari) during Phase 4 before finalizing PDF library selection (fallback: Playwright/Chromium PDF microservice or server HTML-to-PDF).

---

## 3. Core Functional State Machines

### 3.1 Admission Application Lifecycle (M05)
```text
draft
  → application_submitted
      → under_review
          → demo_class_scheduled
              → counselling_completed
                  → approved
                      → fees_pending
                          → admission_confirmed
                              → student_id_generated
                                  → batch_assigned
                                      → student_account_activated
```
**Side-Branch Statuses:** `on_hold`, `waitlisted`, `rejected`, `cancelled`  
**Rules:**
- Every transition is written atomically via RPC into `admission_applications.status` and appended to `admission_status_history(from_status, to_status, changed_by, reason, changed_at)`.
- `application_submitted` triggers duplicate detection (normalized phone + DOB + full name fuzzy check, plus email check). Matches flag `potential_duplicate_of` for reviewer action without silently discarding submissions.
- Student age is computed server-side from `date_of_birth` relative to `Asia/Kolkata` date. If `age < 18`, guardian details + verifiable guardian consent are mandatory before leaving `draft`.
- `student_id_generated` uses an atomic Postgres sequence/counter table per `(organization_id, financial_or_calendar_year)` with row-level lock (`FOR UPDATE`) so IDs like `BW-2026-0001` are strictly unique and gap-controlled.
- Never transition directly from `application_submitted` to `student_account_activated`.

### 3.2 CRM Enquiry Pipeline (M06)
`new_enquiry` → `contacted` → `interested` → `demo_scheduled` → `demo_completed` → `follow_up_required` → `admission_confirmed` | `not_interested` | `closed`
- Direct conversion from Enquiry → Admission Application links `admission_applications.enquiry_id` and pre-fills known fields.

### 3.3 Studio Booking Lifecycle (M16)
`requested` → `pending_approval` → `payment_pending` → `confirmed` → `in_progress` → `completed`  
Side statuses: `rescheduled`, `cancelled`, `no_show`
- Temporary hold (`hold_expires_at`, e.g., 30 minutes) blocks conflicting requests during payment checkout; expired holds auto-release via scheduled job.
- Confirmation requires: (a) no overlapping confirmed/held booking or maintenance window for the room, (b) assigned sound engineer availability (if requested), and (c) required advance payment verified (or authorized admin override logged in audit trail).

### 3.4 Music Production Project Workflow (M17)
`enquiry` → `quotation` → `client_approval` → `advance_payment` → `composition` → `arrangement` → `recording` → `editing` → `mixing` → `mastering` → `client_review` → `revisions` → `final_approval` → `delivery` → `project_closure`
- Quotation acceptance atomically converts an approved quotation into a `production_projects` record, copying quoted line items, agreed `max_revisions`, and payment milestones.
- File delivery unlocks final master download strictly when `remaining_balance == 0` (unless an authorized override is recorded).

---

## 4. Server-Side Business Rules & Invariants

### 4.1 Financial & Double-Entry Accounting Invariants (M11, M20, M21, M22)
1. **Zero Floating-Point Money:** All currency columns use `NUMERIC(12,2)` (or `NUMERIC(14,2)` for consolidated summaries). Rounding uses banker's/standard half-up rounding to 2 decimals on the server.
2. **Balanced Journal Guarantee:** A Postgres `CONSTRAINT TRIGGER` (deferred to transaction commit) enforces `SUM(debit) = SUM(credit)` and `SUM(debit) > 0` for every posted `journal_entries` record. Unbalanced drafts cannot move to `posted`.
3. **Immutability of Finalized Records:** Posted payments, receipts, invoices, and journal entries **cannot** be `UPDATE`d (amount/account) or `DELETE`d. Corrections require linked `reversal` or `credit_note` entries with reason, approver ID, and timestamp.
4. **Server-Computed Fees:** Online admission totals, discounts, scholarships, GST, late fees, and installment schedules are calculated strictly on the server from DB rules—never trusted from client payloads.
5. **Payment Idempotency:** Razorpay order creation uses an idempotency key; webhook processing inserts `event_id` into `payment_webhook_events` with `UNIQUE(provider, event_id)` inside a transaction before creating `payments`, `payment_allocations`, `receipts`, and `journal_entries`. Duplicate webhooks return `200 OK` with no side effects.
6. **Student Archival Safety:** Changing a student status to `inactive`/`dropout`/`archived` preserves all historical fee plans, charges, payments, receipts, and journals forever.
7. **Enrollment Price Snapshot:** Updating a course's fee or syllabus creates a new version/update; existing `enrollments` keep their `agreed_fee_snapshot` and `course_version_id` unless an authorized amendment is logged.

### 4.2 Scheduling & Capacity Invariants (M07, M09, M16)
1. **Batch Capacity:** Enrolling into a batch runs under `SELECT ... FROM batches WHERE id = $1 FOR UPDATE` checking `active_member_count < max_capacity`.
2. **Conflict Prevention:** Use PostgreSQL `EXCLUDE USING gist` constraints (with `btree_gist` extension) on `tstzrange(start_at, end_at)` for:
   - `studio_bookings` (active/confirmed/non-expired holds per `room_id` and per `sound_engineer_id`).
   - `class_sessions` (scheduled/rescheduled sessions per `classroom_id` and per `faculty_id`).
   - Room maintenance windows checked prior to confirmation.

### 4.3 LMS, Examination & Certificate Rules (M13, M14, M15)
- Signed lesson URLs are issued only after server verifies: (a) authenticated student has an active enrollment covering the course version, (b) fee hold policy (if enabled by owner) is satisfied, or (c) user is assigned faculty / authorized admin.
- Exam total percentage, grade band, and pass/fail status are derived server-side from configured `examinations` grading rules.
- Public certificate & Student ID QR verification (`/verify/[type]/[code]`) exposes **minimal fields only**: holder name, certificate/ID number, course/title, issue date, validity/status (`valid` / `revoked`), and issuer name. No phone, email, address, DOB, or marks are exposed publicly.

### 4.4 Offline PWA Sync Conflict Rules (Section 45)
- Offline drafts are limited to **attendance marking** and **new enquiries** only.
- Each offline mutation carries a client-generated UUID (`client_mutation_id`) stored uniquely on the server to prevent duplicates on retry.
- For attendance conflicts (two users modifying the same session/student offline), server applies last-authorized-write with an automatic `attendance_correction` audit entry flagging the overwritten status for admin/faculty review.

---

## 5. Validation, Error Handling & Observability

- **Input Validation:** Shared `zod` schemas validate on both client (UX) and server (security). Reject unknown keys on sensitive mutations.
- **File Uploads:** Validate MIME type via allowlist, magic-byte inspection where feasible, and configurable max size (e.g., Photos ≤ 5 MB, Docs/PDFs ≤ 10 MB, Audio ≤ 100 MB, Video ≤ 500 MB via multipart presigned upload). Block executable/script extensions (`.exe`, `.sh`, `.html`, `.svg` for untrusted uploads).
- **Safe Errors:** Structured error codes returned to clients (`{ code, message, fieldErrors, correlationId }`). Never expose stack traces, SQL errors, env names, or internal record existence (avoid IDOR enumeration by returning `404`/`403` consistently).
- **Monitoring:** Server & client error telemetry (e.g., Sentry free tier or structured logs), webhook failure alerts, cron job heartbeat tracking.

---

## 6. Target Performance & Availability SLAs

| Metric | Target |
|---|---|
| Public website LCP (4G mobile) | ≤ 2.5 seconds |
| Authenticated dashboard API p95 | ≤ 500 ms (paginated queries) |
| Studio availability check p95 | ≤ 300 ms |
| Webhook acknowledgement | ≤ 2 seconds (HTTP 200) |
| Database RPO (Recovery Point Objective) | ≤ 24h (daily backups on Pro); ≤ 2 min once PITR enabled at scale |
| Database RTO (Recovery Time Objective) | ≤ 4 hours documented restore runbook |
| Uptime goal (production paid tiers) | 99.5% – 99.9% (dependent on hosting/Supabase SLA) |
