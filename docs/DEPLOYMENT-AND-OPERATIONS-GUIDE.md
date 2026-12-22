# Blue Waves Music Studio — Deployment, Backup & Operations Guide (Phases 9–10)

This guide covers taking the verified Next.js + Supabase platform from local development to production securely.

---

## 1. Create Dedicated Supabase Project & Apply Migrations

1. Create a dedicated Supabase project (do **not** reuse unrelated projects).
   - For production with real students/payments, use **Supabase Pro (\$25/mo)** for always-on compute and daily 7-day automated backups.
   - Recommended region: **`ap-south-1` (Mumbai)** for lowest latency in India.
2. Apply all **9 sequential migrations** in order via Supabase CLI or SQL Editor:
   - `20261221000001_core_rbac_foundation.sql`
   - `20261221000002_cms_media_catalog.sql`
   - `20261221000003_crm_admissions.sql`
   - `20261221000004_academy_mis.sql`
   - `20261221000005_fees_and_payments.sql`
   - `20261221000006_lms_exams_certificates.sql`
   - `20261221000007_studio_and_production.sql`
   - `20261221000008_erp_inventory_payroll_accounting.sql`
   - `20261221000009_notifications_and_comms.sql`
3. Run `supabase/seed.sql` to populate the 3 business divisions, 10 roles, permission codes, **21 production services**, **11 recording services**, and **25 academy/DAW courses**.
4. Create the owner's Auth user in Supabase Auth, then assign the `super_admin` role in `public.user_roles`. **Enable TOTP MFA immediately.**

---

## 2. Environment Variables (`.env.local` / Hosting Secrets)

Copy `.env.example` and configure **server-only** secrets in your hosting dashboard (never commit real values):
- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only)*
- Cloudflare R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`, `R2_PUBLIC_BASE_URL`
- Razorpay (Test first → Live only after KYC & approval): `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- Official WhatsApp Cloud API: `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
- Resend Email: `RESEND_API_KEY`, `EMAIL_FROM_ADDRESS`

---

## 3. Hosting Deployment

- **Recommended Budget Option:** **Cloudflare Workers Paid (\$5/mo)** via `@opennextjs/cloudflare` (commercial use allowed, \$0 egress).
- **Zero-Friction Option:** **Vercel Pro (\$20/seat/mo)** *(Hobby prohibits commercial use).*
- Configure custom domain DNS + HTTPS SSL + verify **SPF / DKIM / DMARC** for Resend email delivery.

---

## 4. Webhooks Configuration

- **Razorpay:** Point webhook to `https://<your-domain>/api/webhooks/razorpay` for `payment.captured`, set `RAZORPAY_WEBHOOK_SECRET`.
- **Meta WhatsApp:** Point webhook to `https://<your-domain>/api/webhooks/whatsapp`, set verify token matching `WHATSAPP_WEBHOOK_VERIFY_TOKEN`.

---

## 5. Pre-Launch Security & QA Checklist (Phase 9)

- [ ] Confirm `NEXT_PUBLIC_DEMO_MODE=false` and purge any rows where `is_demo_data = true`.
- [ ] Run Supabase Security Advisors (`get_advisors` / `supabase db advisors`).
- [ ] Verify RLS enabled on **100% of `public` tables**.
- [ ] Test duplicate Razorpay webhook replay (`200 { duplicate: true }`, single payment row).
- [ ] Verify private R2 bucket rejects unauthenticated direct access (`403`).
- [ ] Verify Super Admin, Academy Admin, Accountant & Studio Manager MFA enabled.
- [ ] Perform a quarterly backup restore drill into a fresh staging DB (`pg_dump` → `pg_restore`), verifying latest receipt number and balanced `journal_entries`.
- [ ] Confirm `/api/health` returns `ok` and all required integrations `true`.
- [ ] Publish owner-verified Legal Pages (Privacy Policy, Terms, Refund Policy) via `/admin/cms`.
