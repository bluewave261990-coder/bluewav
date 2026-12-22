# 10 — Security, Data Privacy & Disaster Recovery Plan

---

## 1. Threat Model & Defense-in-Depth Architecture

| Threat | Mitigation |
|---|---|
| **Unauthorized cross-user / cross-branch access (IDOR)** | Postgres RLS on 100% of `public` tables + `user_branch_access` intersection + server ownership checks + UUID primary keys |
| **Privilege escalation / Admin takeover** | Mandatory **TOTP MFA (AAL2)** for `super_admin`, `academy_admin`, `accountant`, `studio_manager`; server-side role checks; role changes require `super_admin` + AAL2 + audit log |
| **Secret leakage to browser** | Strict env separation; `import 'server-only'` on admin Supabase, R2, Razorpay, WhatsApp & Resend modules; CI secret scanning (gitleaks) |
| **Payment spoofing & replay** | Server-side Order creation; HMAC-SHA256 webhook verification; `UNIQUE(provider, event_id)` idempotency; never trust frontend payment success flags |
| **SQL injection / XSS / CSRF** | Parameterized PostgREST/RPC queries; React auto-escaping; strict CSP headers; `HttpOnly; SameSite=Lax; Secure` cookies; no untrusted `.svg` uploads |
| **Brute-force / bot spam on public forms** | Cloudflare Turnstile or honeypot + IP/phone rate limiting on `/admission`, `/book-studio`, `/book-demo`, `/contact`, and `/login` (e.g., Upstash Redis or edge limiter) |
| **Private media URL scraping** | All 8 private buckets deny public access; short-TTL (5–15 min) presigned GET URLs issued only after server verifies enrollment / payment / ownership |
| **Financial tampering** | Append-only `journal_entries`, `payments`, `receipts`, `audit_logs`; hard deletes blocked via DB privileges + triggers; reversal/credit-note only |
| **CSV/Excel formula injection** | Export serializer prefixes cell values starting with `=`, `+`, `-`, `@`, `\t`, `\r` safely |

---

## 2. Authentication, Password & Session Policy

- **Auth Provider:** Supabase Auth (bcrypt/Argon2 password hashing, secure JWT rotation).
- **Password Policy:** Minimum 10 characters, mixed case + number/symbol, leaked-password protection enabled (HIBP check in Supabase Auth settings when on supported plan).
- **Session Expiration:** Short-lived access tokens (15–60 min), refresh token rotation, configurable idle timeout for Admin/Accountant consoles, remote "Sign out all devices" for compromised accounts.
- **Account Deactivation:** Instantly sets `profiles.is_active = false`, revokes sessions, and blocks RLS access **without deleting historical financial or academic records**.
- **Resume Draft Security:** Online admission drafts are resumed via single-use/short-lived signed token or mobile/email OTP verification—never by guessable application reference numbers alone.

---

## 3. India Privacy Compliance — DPDP Act 2023 & Minor Protection

Under India's **Digital Personal Data Protection (DPDP) Act, 2023**, any individual **under 18 years of age** is legally classified as a child. Our design incorporates strict safeguards:

1. **Verifiable Parental / Guardian Consent (Age < 18):**
   - Server computes exact age from `date_of_birth` (`Asia/Kolkata`).
   - If `age < 18`, Section B (Parent/Guardian) is mandatory; adult guardian consent is logged in `admission_consents` with timestamp, IP/device metadata, policy version, and verification method (e.g., verified OTP/email to guardian + optional signed consent upload or DigiLocker/token integration if mandated at scale).
2. **Prohibited Minor Processing:** Zero behavioral tracking, zero targeted advertising, and zero third-party ad pixels on Student/Parent portals or minor admission flows.
3. **Data Minimization (No Default Aadhaar):** Aadhaar is **not** required or collected by default. Any identity document upload is strictly optional and only when genuinely needed (e.g., examination board verification).
4. **Separate Granular Consents:**
   - Core admission & academy service processing (mandatory)
   - Photo / video publication consent for website & social media (strictly **optional**; unconsented students are excluded from `/student-performances` and `/gallery` selectors)
   - WhatsApp / Email promotional communication consent (strictly **optional**; transactional utility messages handled separately per law)
5. **Data Subject Rights & Retention:**
   - Export own data (JSON/PDF), request correction, withdraw optional consents, request account deactivation/erasure.
   - **Legal Retention Exception:** Under Indian tax/accounting statutes (GST / Income Tax records, typically up to 6–8 years), finalized invoices, receipts, fee ledgers, and journal entries are retained securely even after personal profile anonymization/deactivation.

---

## 4. Audit Logging Policy (Immutable Append-Only)

Table: `public.audit_logs` (no `UPDATE` or `DELETE` granted to any API role).  
Logged events:
- Admission status changes, edits, document verification, approval/rejection
- Student profile changes & status transitions
- Attendance corrections (old status, new status, reason, approver)
- Fee structure changes, discounts, scholarships, adjustments, payments, refunds, reversals
- Journal postings, accounting year locks, bank reconciliations
- Role / permission / branch-access changes & MFA resets
- Sensitive private document access (admission docs, employee bank/KYC, master deliveries)
- Report & bulk data exports (filters used, row count, format)
- Record archival / authorized deletion

**Strict Redaction Rule:** Never log passwords, OTPs, JWTs, API keys, webhook signatures, raw Razorpay card data, or full unmasked bank account numbers.

---

## 5. HTTP Security Headers & Environment Safety

Applied globally in `middleware.ts` / `next.config`:
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` (except public embeds allowed strictly outbound)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(self), microphone=(self), geolocation=()` (camera/mic only for optional QR scan & LMS practice upload)
- Strict `Content-Security-Policy` allowlisting Supabase, Cloudflare R2, Razorpay Checkout, `youtube-nocookie.com`, and Spotify embeds.
- `.gitignore` excludes `.env*` (except `.env.example`), local keys, and dump files.

---

## 6. Backup, Retention & Disaster Recovery Runbook

| Tier | Backup Mechanism | RPO | RTO | Test Cadence |
|---|---|---|---|---|
| **Dev / Staging** | Git migrations + scripted `pg_dump` | Best effort | — | Before major migrations |
| **Production (100–500 students, Supabase Pro)** | Daily automated Supabase DB backups (7-day retention) **plus** weekly encrypted `pg_dump` off-site archive to separate Cloudflare R2 backup bucket (90-day retention) | ≤ 24h | ≤ 4h | Quarterly restore drill to fresh staging project |
| **Production (1,000–5,000 students)** | Supabase **Point-in-Time Recovery (PITR)** add-on + encrypted off-site backups + R2 object versioning | ≤ 2–5 min | ≤ 1–2h | Quarterly restore drill + documented checksum verification |

**Recovery Steps:** (1) Isolate compromised service/keys → (2) Notify Super Admin → (3) Restore DB snapshot to clean target → (4) Verify row counts, latest receipt number, and `enforce_balanced_journal()` integrity across all `journal_entries` → (5) Reconcile Razorpay settlements missed during outage window via API pull → (6) Cut over traffic & file post-incident report.
