# Blue Waves Music Studio — API Reference

All routes live under `/api/*`, validate input with **Zod**, enforce authentication & RLS server-side where required, and return structured errors without exposing stack traces or SQL internals.

| Domain | Method | Route | Auth / Guard | Notes |
|---|---|---|---|---|
| **Health** | `GET` | `/api/health` | Public | Safe readiness flags (`supabase`, `r2Storage`, `razorpay`, `whatsapp`, `email`) |
| **Public Enquiry** | `POST` | `/api/enquiries` | Public + Consent + Honeypot | Inserts into `contact_enquiries` (`status = 'new'`) |
| **CRM** | `GET/POST` | `/api/crm/enquiries` | Staff (`crm.view`/`create`) | Filtered lead list & walk-in/phone creation + dup check |
| | `PATCH` | `/api/crm/enquiries/[id]` | Staff (`crm.edit`) | Pipeline stage, counsellor & notes |
| | `POST` | `/api/crm/enquiries/[id]/followups` | Staff (`crm.edit`) | Logs communication & updates next follow-up |
| | `POST` | `/api/crm/demos` | Public + Consent | Creates demo class booking request |
| **Admissions** | `POST` | `/api/admissions/draft` | Public / Token Hash | Save/update draft; returns raw resume token once |
| | `POST` | `/api/admissions/resume` | Ref + Token (`timingSafeEqual`) | Safely recovers incomplete draft |
| | `POST` | `/api/admissions/submit` | Public + Strict Zod | Enforces DPDP minor (`<18`) guardian consent, server fees, dup check, never auto-approves |
| | `POST` | `/api/admissions/[id]/transition` | Staff (`admissions.view`) | Lifecycle graph guard, atomic `BW-YYYY-XXXX` Student ID, immutable history + audit log |
| **Academy MIS** | `GET` | `/api/academy/students` | Staff (`students.view`) | Search/filter student master |
| | `POST` | `/api/academy/students/[id]/enrollments` | Staff (`students.edit`) | Multi-course enrollment with frozen fee snapshot |
| | `GET/POST` | `/api/academy/batches` | Staff | Batch list & creation |
| | `POST` | `/api/academy/batches/[id]/enroll` | Staff (`students.edit`) | Enforces DB `FOR UPDATE` capacity (`409 BATCH_FULL`) |
| | `GET/POST` | `/api/academy/sessions` | Staff | Enforces GiST overlap guard (`409 SCHEDULE_CONFLICT`) |
| | `POST` | `/api/academy/attendance` | Staff / Assigned Faculty | Idempotent upsert (`client_mutation_id`) |
| | `POST` | `/api/academy/attendance/correct` | Staff (`attendance.edit`) | Mandatory reason → immutable `attendance_corrections` |
| | `GET/POST` | `/api/academy/faculty` | Staff | Private faculty records |
| **Fees & Payments** | `POST` | `/api/fees/plans` | Staff (`fees.collect`) | Creates plan + exact paise installment schedule |
| | `POST` | `/api/fees/collect` | Staff (`fees.collect`) | Offline payment, FIFO allocation, atomic `BW-REC-FY-XXXX` |
| | `POST` | `/api/fees/refund` | Staff (`accounting.post`) | Linked refund preserving original payment row |
| | `POST` | `/api/payments/razorpay/order` | Auth | Reads exact due amount from DB + idempotency key |
| | `POST` | `/api/webhooks/razorpay` | **HMAC-SHA256** | `UNIQUE(provider, event_id)` dedupe; duplicate returns `200` |
| | `GET` | `/api/receipts/[id]/print` | Auth (RLS scoped) | Branded printable HTML/PDF receipt |
| **LMS / Exams / Certs** | `POST` | `/api/lms/progress` | Auth (Own/Staff) | Toggle lesson completion |
| | `POST` | `/api/exams/results` | Staff/Faculty | Server-computed percentage, grade & pass/fail |
| | `POST` | `/api/certificates/issue` | Staff (`students.edit`) | Atomic `BW-CERT-YYYY-XXXX` + random QR code |
| | `POST` | `/api/certificates/[id]/revoke` | Staff (`students.edit`) | Mandatory reason + audit log |
| | `GET` | `/api/credentials/print/[type]/[id]` | Auth (RLS scoped) | Printable Certificate / Digital ID Card |
| **Studio & Production** | `GET/POST` | `/api/studio/bookings` | Public POST / Staff GET | Server price estimate; GiST overlap (`409 ROOM_UNAVAILABLE`) |
| | `POST` | `/api/studio/bookings/[id]/status` | Staff (`studio.edit`) | Hold expiry (30 min) + immutable status history |
| | `POST` | `/api/production/quotations/[id]/convert` | Staff (`production.edit`) | Atomic approved quote → 15-stage project |
| | `POST` | `/api/production/projects/[id]/expenses` | Staff (`production.edit`) | Logs project expense & updates totals |
| **ERP & Reports** | `POST` | `/api/inventory/transactions` | Staff (`inventory.edit`) | Equipment OUT/IN updating live availability |
| | `POST` | `/api/accounting/journals` | Staff (`accounting.post`) | Double-entry validator + DB constraint trigger |
| | `GET` | `/api/reports/export/[report]` | Auth (RLS scoped) | Audited CSV download (`students`/`payments`/`expenses`/`equipment`) with formula neutralization |
| **Webhooks** | `GET/POST` | `/api/webhooks/whatsapp` | Meta Verify Token | Verification challenge & delivery status updates |
