# 06 — Database Schema & Entity-Relationship Diagrams

**Engine:** PostgreSQL 15+ (Supabase)  
**Extensions:** `pgcrypto` (UUIDs), `btree_gist` (non-overlapping schedule exclusion constraints), `pg_trgm` (fast fuzzy search & duplicate detection), `pg_cron` (scheduled reminders & expired hold cleanup).  
**Conventions:**
- Primary keys: `UUID DEFAULT gen_random_uuid()`
- Money fields: `NUMERIC(12,2)` (and `NUMERIC(14,2)` on reporting views/aggregates) — **zero floats**
- Timestamps: `TIMESTAMPTZ` (stored UTC, displayed `Asia/Kolkata`)
- Multi-tenant / multi-branch readiness: `organization_id`, `division_id`, and `branch_id` foreign keys on operational & financial tables
- Standard audit columns: `created_at`, `updated_at`, `created_by`, `updated_by`, `status`, plus `is_demo_data BOOLEAN DEFAULT false` on mutable seedable entities so demo rows can be purged cleanly before production.

---

## 1. Domain Entity-Relationship Diagrams (Mermaid)

### 1.1 Core, RBAC, Branching & Audit
```mermaid
erDiagram
    organizations ||--o{ business_divisions : owns
    organizations ||--o{ branches : operates
    organizations ||--o{ system_settings : configures
    profiles ||--o{ user_roles : assigned
    roles ||--o{ user_roles : grants
    roles ||--o{ role_permissions : has
    permissions ||--o{ role_permissions : maps
    profiles ||--o{ user_branch_access : scoped_to
    branches ||--o{ user_branch_access : allows
    profiles ||--o{ audit_logs : performs
```

### 1.2 CRM, Admissions, Students, Courses & Timetable
```mermaid
erDiagram
    enquiries ||--o{ enquiry_followups : tracks
    enquiries ||--o{ demo_bookings : books
    enquiries ||--o| admission_applications : converts_to
    admission_applications ||--o{ admission_status_history : logs
    admission_applications ||--o{ admission_documents : attaches
    admission_applications ||--o{ admission_consents : records
    admission_applications ||--o| students : confirms_as

    students ||--o{ student_guardians : linked_to
    guardians ||--o{ student_guardians : cares_for
    students ||--o{ student_documents : stores
    students ||--o{ student_status_history : tracks
    students ||--o{ student_notes : annotates
    students ||--o{ enrollments : enrolls

    course_categories ||--o{ courses : groups
    courses ||--o{ course_versions : versions
    course_versions ||--o{ course_modules : contains
    course_modules ||--o{ course_lessons : contains
    course_versions ||--o{ enrollments : snapshots
    courses ||--o{ batches : schedules
    batches ||--o{ batch_students : holds
    students ||--o{ batch_students : joins
    faculty ||--o{ batches : teaches
    classrooms ||--o{ class_sessions : hosts
    batches ||--o{ class_sessions : generates
    class_sessions ||--o{ attendance : records
```

### 1.3 Fees, Razorpay & Double-Entry Accounting
```mermaid
erDiagram
    students ||--o{ student_fee_plans : billed_by
    fee_structures ||--o{ student_fee_plans : templates
    student_fee_plans ||--o{ fee_installments : splits_into
    student_fee_plans ||--o{ fee_charges : adds
    discounts ||--o{ student_fee_plans : reduces
    scholarships ||--o{ student_fee_plans : waives
    payments ||--o{ payment_allocations : allocates
    fee_installments ||--o{ payment_allocations : settles
    payment_gateway_orders ||--o| payments : verifies
    payment_webhook_events ||--o{ payment_gateway_orders : updates
    payments ||--o| receipts : issues
    payments ||--o{ refunds : reverses
    invoices ||--o{ invoice_items : lists
    invoices ||--o{ credit_notes : adjusts

    financial_years ||--o{ journal_entries : groups
    chart_of_accounts ||--o{ journal_entry_lines : posts_to
    journal_entries ||--o{ journal_entry_lines : balances
    expenses ||--o| journal_entries : posts
    purchases ||--o| journal_entries : posts
    suppliers ||--o{ purchases : supplies
    bank_accounts ||--o{ bank_reconciliation : reconciles
```

### 1.4 Studio Booking, Production Projects & Equipment
```mermaid
erDiagram
    studio_rooms ||--o{ studio_pricing : priced_by
    studio_rooms ||--o{ studio_availability : defines
    studio_rooms ||--o{ studio_bookings : reserves
    studio_services ||--o{ studio_bookings : provides
    clients ||--o{ studio_bookings : requests
    studio_bookings ||--o{ booking_status_history : logs
    studio_bookings ||--o{ booking_payments : settles
    studio_bookings ||--o{ booking_equipment : uses
    equipment ||--o{ booking_equipment : allocated

    clients ||--o{ client_contacts : employs
    clients ||--o{ quotations : receives
    quotations ||--o{ quotation_items : itemizes
    quotations ||--o| production_projects : converts_to
    production_projects ||--o{ project_members : staffed_by
    production_projects ||--o{ project_milestones : tracks
    production_projects ||--o{ project_tasks : executes
    production_projects ||--o{ project_revisions : iterates
    production_projects ||--o{ project_files : versions
    production_projects ||--o{ project_feedback : collects
    production_projects ||--o{ project_expenses : spends
    production_projects ||--o{ project_deliveries : delivers

    equipment_categories ||--o{ equipment : groups
    equipment ||--o{ equipment_transactions : moves
    equipment ||--o{ equipment_assignments : issued_to
    equipment ||--o{ equipment_maintenance : serviced_by
    equipment ||--o{ equipment_damage_reports : flags
```

---

## 2. Complete Table Catalog (All 11 Domains, 108 Tables)

### Domain A — Core System (12 tables)
`organizations`, `business_divisions`, `branches`, `profiles`, `roles`, `permissions`, `user_roles`, `role_permissions`, `user_branch_access`, `system_settings`, `document_sequences` *(atomic ID counters for `BW-2026-0001`, receipts, certificates, invoices, projects)*, `audit_logs` *(append-only)*.

### Domain B — Admission & CRM (7 tables)
`enquiries`, `enquiry_followups`, `demo_bookings`, `admission_applications`, `admission_status_history`, `admission_documents`, `admission_consents` *(DPDP Act verifiable guardian consent, photo/video publication consent, rules acceptance, IP/timestamp)*.

### Domain C — Student Management (7 tables)
`students`, `guardians`, `student_guardians`, `student_documents`, `student_status_history`, `student_notes`, `enrollments` *(stores frozen `agreed_fee_snapshot` & `course_version_id`)*.

### Domain D — Academic Management (13 tables)
`course_categories`, `courses`, `course_versions`, `course_modules`, `course_lessons`, `batches`, `batch_students`, `classrooms`, `class_schedules`, `class_sessions`, `holidays`, `batch_transfer_history`, `attendance` *(plus `client_mutation_id UNIQUE` for offline PWA idempotency)*.

### Domain E — Faculty & Employees (10 tables)
`faculty`, `employees` *(bank details isolated in restricted columns/view)*, `faculty_courses`, `faculty_batches`, `employee_attendance`, `employee_leaves`, `salary_structures`, `salary_advances`, `payroll`, `payroll_items`.

### Domain F — Fees & Accounting (26 tables)
`fee_structures`, `student_fee_plans`, `fee_charges`, `fee_installments`, `discounts`, `scholarships`, `payments`, `payment_allocations`, `payment_gateway_orders`, `payment_webhook_events` *(`UNIQUE(provider, event_id)`)*, `receipts`, `refunds`, `invoices`, `invoice_items`, `credit_notes`, `chart_of_accounts`, `journal_entries`, `journal_entry_lines`, `expenses`, `suppliers`, `purchases`, `financial_years`, `bank_accounts`, `bank_reconciliation`, `tax_rates` *(configurable GST slabs)*, `reconciliation_items`.

### Domain G — LMS & Examinations (11 tables)
`learning_materials`, `lesson_progress`, `assignments`, `assignment_submissions`, `assessments`, `examinations`, `examination_results`, `student_progress_reports`, `certificates`, `certificate_templates`, `student_id_cards`.

### Domain H — Recording Studio (8 tables)
`studio_rooms`, `studio_services`, `studio_pricing`, `studio_availability`, `studio_bookings`, `booking_status_history`, `booking_payments`, `booking_equipment`.

### Domain I — Music Production (13 tables)
`clients`, `client_contacts`, `quotations`, `quotation_items`, `production_projects`, `project_members`, `project_tasks`, `project_milestones`, `project_expenses`, `project_files`, `project_revisions`, `project_feedback`, `project_deliveries`.

### Domain J — Inventory (6 tables)
`equipment_categories`, `equipment`, `equipment_transactions`, `equipment_assignments`, `equipment_maintenance`, `equipment_damage_reports`.

### Domain K — Website & Communication (18 tables)
`website_pages`, `website_sections`, `website_banners`, `website_services`, `media_assets`, `portfolio_tracks`, `playlists`, `portfolio_videos`, `artist_profiles`, `testimonials`, `blog_posts`, `events`, `event_registrations`, `pricing_packages`, `contact_enquiries`, `notification_templates`, `notifications`, `notification_delivery_logs`, `communication_history`. *(Note: `playlist_tracks` junction table recommended for ordered playlists.)*

---

## 3. Critical Constraints, Indexes & Postgres Best Practices

### 3.1 Conflict-Prevention Exclusion Constraints
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Prevent overlapping confirmed/in-progress/active-hold studio room bookings
ALTER TABLE public.studio_bookings
  ADD CONSTRAINT no_overlapping_room_bookings
  EXCLUDE USING gist (
    room_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status IN ('confirmed', 'in_progress', 'payment_pending'));

-- Prevent overlapping faculty sessions
ALTER TABLE public.class_sessions
  ADD CONSTRAINT no_overlapping_faculty_sessions
  EXCLUDE USING gist (
    faculty_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status IN ('scheduled', 'rescheduled', 'completed'));

-- Prevent overlapping classroom sessions
ALTER TABLE public.class_sessions
  ADD CONSTRAINT no_overlapping_classroom_sessions
  EXCLUDE USING gist (
    classroom_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (classroom_id IS NOT NULL AND status IN ('scheduled', 'rescheduled', 'completed'));
```
*(Expired `payment_pending` holds are swept by `pg_cron` every 5 minutes, transitioning them to `cancelled` so the GiST slot releases automatically.)*

### 3.2 Double-Entry Balanced Journal Trigger
```sql
CREATE OR REPLACE FUNCTION public.enforce_balanced_journal()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  v_debit  NUMERIC(14,2);
  v_credit NUMERIC(14,2);
BEGIN
  IF (SELECT status FROM public.journal_entries WHERE id = COALESCE(NEW.journal_entry_id, OLD.journal_entry_id)) = 'posted' THEN
    SELECT COALESCE(SUM(debit),0), COALESCE(SUM(credit),0)
      INTO v_debit, v_credit
      FROM public.journal_entry_lines
     WHERE journal_entry_id = COALESCE(NEW.journal_entry_id, OLD.journal_entry_id);
    IF v_debit <= 0 OR v_debit <> v_credit THEN
      RAISE EXCEPTION 'Journal entry must be strictly balanced (debit % != credit %)', v_debit, v_credit;
    END IF;
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_balanced_journal
  AFTER INSERT OR UPDATE OR DELETE ON public.journal_entry_lines
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.enforce_balanced_journal();
```

### 3.3 Supabase RLS Performance & Security Patterns
- Enable RLS on **every** table in `public` (zero exceptions).
- Wrap auth calls as `(select auth.uid())` inside policies so Postgres evaluates once per query instead of per row.
- Always index columns used in RLS `USING` clauses and all foreign keys (`student_id`, `branch_id`, `division_id`, `batch_id`, `faculty_id`, `client_id`, `user_id`, `status`, `created_at`).
- Use `SECURITY DEFINER` RPCs with explicit `SET search_path = ''` strictly for atomic multi-table operations: `generate_document_number()`, `approve_admission_and_enroll()`, `post_payment_and_journal()`, `convert_quotation_to_project()`, `verify_public_credential()`.
- Revoke public `INSERT`/`UPDATE`/`DELETE` on `audit_logs`, `payment_webhook_events`, `journal_entries`, `journal_entry_lines`, and `receipts`.

### 3.4 Key Composite & Partial Indexes
- `enquiries (branch_id, status, next_followup_at)` — CRM daily follow-up queue
- `enquiries USING gin (full_name gin_trgm_ops)` + normalized `phone` btree — duplicate lead detection
- `fee_installments (student_id, due_date) WHERE status IN ('pending','partial','overdue')` — overdue reminders
- `payments (payment_date DESC, division_id)` — daily/monthly collections
- `audit_logs (entity_type, entity_id, created_at DESC)` — record audit drawer
- `website_pages (slug, status) WHERE status = 'published'` — fast SSR public routes
