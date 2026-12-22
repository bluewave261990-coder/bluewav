# Blue Waves Music Studio — Maintenance, Backup & Recovery Runbook

---

## 1. Routine Scheduled Maintenance Jobs (`pg_cron` / Host Cron)

1. **Release Expired Studio Holds (every 5 minutes):**
   ```sql
   UPDATE public.studio_bookings
      SET status = 'cancelled'
    WHERE status = 'payment_pending'
      AND hold_expires_at IS NOT NULL
      AND hold_expires_at < timezone('utc', now());
   ```
2. **Flag Overdue Fee Installments (daily at 00:15 IST):**
   ```sql
   UPDATE public.fee_installments
      SET status = 'overdue'
    WHERE status IN ('pending', 'partial')
      AND due_date < (timezone('Asia/Kolkata', now()))::date;
   ```
3. **Notification Queue & Reminders (Phase 8 activation):** Schedule daily checks for upcoming fee due dates (T-3 days), overdue alerts, tomorrow's classes, equipment maintenance dates, and CRM follow-ups respecting `notification_preferences`.

---

## 2. Database Backup & Quarterly Restore Drill

### Manual Off-Site Encrypted Backup (Weekly Recommended)
```bash
# Requires PostgreSQL client tools and SUPABASE_DB_URL (never commit dumps!)
pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --file="bluewaves-$(date +%Y%m%d).dump"
```
Upload encrypted `.dump` files to a **separate** private backup bucket (e.g., Cloudflare R2 `blue-waves-backups`) with 90-day retention.

### Restore Drill into Clean Staging Database
```bash
pg_restore --clean --if-exists --no-owner --dbname="$STAGING_DB_URL" "bluewaves-YYYYMMDD.dump"
```
**Post-Restore Verification Checklist:**
1. Run `supabase/tests/rls_and_invariants.sql` (confirm all 10 pgTAP assertions pass).
2. Confirm latest `receipt_number`, `student_id_code`, and `certificate_number` match pre-backup counts.
3. Verify **zero unbalanced posted journal entries**:
   ```sql
   SELECT je.entry_number, SUM(l.debit) AS dr, SUM(l.credit) AS cr
     FROM public.journal_entries je
     JOIN public.journal_entry_lines l ON l.journal_entry_id = je.id
    WHERE je.status = 'posted'
    GROUP BY je.entry_number
   HAVING SUM(l.debit) <> SUM(l.credit);
   -- Must return 0 rows!
   ```
4. Reconcile any Razorpay payments captured during an outage window by pulling from the Razorpay Dashboard/API.

---

## 3. Pre-Go-Live Demo Data Purge
Before switching `NEXT_PUBLIC_DEMO_MODE=false` in production:
```sql
DELETE FROM public.website_banners WHERE is_demo_data = true;
DELETE FROM public.portfolio_tracks WHERE is_demo_data = true;
DELETE FROM public.testimonials WHERE is_demo_data = true;
DELETE FROM public.blog_posts WHERE is_demo_data = true;
DELETE FROM public.events WHERE is_demo_data = true;
```

---

## 4. Incident Response & Rollback
- **Application Rollback:** Redeploy previous green Git commit/tag via hosting dashboard (Cloudflare Workers / Vercel).
- **Suspected Secret Leak:** Rotate affected key immediately (`SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `RESEND_API_KEY`, or `R2_SECRET_ACCESS_KEY`), redeploy env vars, inspect `audit_logs`, and revoke affected user sessions.
- **Database Migration Safety:** Never run destructive `DROP TABLE` migrations on production financial tables without an approved snapshot backup immediately prior.
