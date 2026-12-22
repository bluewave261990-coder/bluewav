-- ==============================================================================
-- Migration 0003: Phase 2 — CRM Enquiries, Follow-ups, Demo Classes,
-- Complete Online Student Admission (Sections A–G), Consents, Documents,
-- Immutable Status History, and Students Master (Atomic Student ID Foundation)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CRM Enquiries, Follow-ups & Demo Bookings (Module 06)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  enquiry_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  phone_normalized TEXT NOT NULL,
  email TEXT,
  interested_in TEXT,
  service_division TEXT CHECK (service_division IN ('music-academy', 'recording-studio', 'music-production', 'general')),
  source TEXT NOT NULL DEFAULT 'website' CHECK (source IN (
    'website', 'whatsapp', 'telephone', 'walk-in', 'instagram',
    'facebook', 'referral', 'workshop', 'other'
  )),
  preferred_timing TEXT,
  assigned_counsellor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  enquiry_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  next_followup_at TIMESTAMPTZ,
  counselling_notes TEXT,
  demo_status TEXT NOT NULL DEFAULT 'not_requested' CHECK (demo_status IN (
    'not_requested', 'requested', 'scheduled', 'completed', 'no_show', 'cancelled'
  )),
  expected_joining_date DATE,
  pipeline_status TEXT NOT NULL DEFAULT 'new_enquiry' CHECK (pipeline_status IN (
    'new_enquiry', 'contacted', 'interested', 'demo_scheduled',
    'demo_completed', 'follow_up_required', 'admission_confirmed',
    'not_interested', 'closed'
  )),
  potential_duplicate_of UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.enquiry_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  channel TEXT NOT NULL DEFAULT 'phone' CHECK (channel IN ('phone', 'whatsapp', 'email', 'in_person', 'sms', 'note')),
  summary TEXT NOT NULL,
  outcome TEXT,
  next_followup_at TIMESTAMPTZ,
  logged_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.demo_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  course_slug TEXT,
  course_name TEXT NOT NULL,
  preferred_date DATE,
  preferred_slot TEXT,
  learning_mode TEXT NOT NULL DEFAULT 'offline' CHECK (learning_mode IN ('offline', 'online', 'hybrid')),
  assigned_faculty_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'scheduled', 'completed', 'rescheduled', 'no_show', 'cancelled')),
  notes TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 2. Online Student Admission Applications (Module 05 — Sections A–G)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admission_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
  application_ref TEXT NOT NULL UNIQUE,
  -- SHA-256 hash of resume token (raw token returned ONCE to applicant)
  resume_token_hash TEXT,
  resume_token_expires_at TIMESTAMPTZ,

  -- Section A: Personal Information
  full_name TEXT NOT NULL,
  photo_storage_key TEXT,
  date_of_birth DATE,
  calculated_age INT,
  is_minor BOOLEAN NOT NULL DEFAULT false,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  mobile_number TEXT NOT NULL,
  phone_normalized TEXT NOT NULL,
  alternate_mobile TEXT,
  email TEXT,
  address_line TEXT,
  city TEXT,
  state TEXT,
  pin_code TEXT,
  country TEXT NOT NULL DEFAULT 'India',

  -- Section B: Parent & Guardian Information (Mandatory when is_minor = true)
  guardian_name TEXT,
  guardian_relationship TEXT,
  guardian_mobile TEXT,
  guardian_alternate_mobile TEXT,
  guardian_email TEXT,
  emergency_contact TEXT,
  guardian_consent_verified BOOLEAN NOT NULL DEFAULT false,

  -- Section C: Educational Information
  school_or_college TEXT,
  qualification TEXT,
  occupation TEXT,
  previous_training TEXT,
  previous_experience TEXT,
  existing_instruments TEXT,
  learning_objectives TEXT,

  -- Section D: Course Selection
  course_category TEXT,
  selected_courses JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of { slug, name, course_code }
  course_level TEXT DEFAULT 'beginner' CHECK (course_level IN ('beginner', 'intermediate', 'advanced')),
  course_duration TEXT,
  learning_mode TEXT DEFAULT 'offline' CHECK (learning_mode IN ('online', 'offline', 'hybrid')),
  class_format TEXT DEFAULT 'group' CHECK (class_format IN ('group', 'personal')),
  preferred_faculty TEXT,
  preferred_batch TEXT,
  preferred_days TEXT,
  preferred_timing TEXT,
  expected_joining_date DATE,

  -- Section F: Server-Computed Fees & Payment Summary (NUMERIC — zero floats)
  course_fee_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  admission_fee_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  registration_fee_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  scholarship_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_payable_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  installment_preference TEXT DEFAULT 'monthly' CHECK (installment_preference IN ('full', 'quarterly', 'monthly', 'custom')),
  payment_method_preference TEXT DEFAULT 'online' CHECK (payment_method_preference IN ('online', 'upi', 'cash', 'card', 'bank_transfer', 'cheque')),
  initial_payment_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  remaining_balance_amount NUMERIC(12,2) NOT NULL DEFAULT 0,

  -- Workflow & Review State
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
    'draft', 'application_submitted', 'under_review', 'demo_class_scheduled',
    'counselling_completed', 'approved', 'fees_pending', 'admission_confirmed',
    'student_id_generated', 'batch_assigned', 'student_account_activated',
    'on_hold', 'rejected', 'cancelled', 'waitlisted'
  )),
  potential_duplicate_of UUID REFERENCES public.admission_applications(id) ON DELETE SET NULL,
  internal_notes TEXT,
  assigned_batch_label TEXT,
  assigned_faculty_label TEXT,
  submitted_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  generated_student_id UUID,
  applicant_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Append-only status history
CREATE TABLE IF NOT EXISTS public.admission_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.admission_applications(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  reason TEXT,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Private admission documents (Section E — NO default Aadhaar requirement)
CREATE TABLE IF NOT EXISTS public.admission_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.admission_applications(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN (
    'student_photo', 'music_certificate', 'guardian_consent', 'optional_id', 'other'
  )),
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  storage_key TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected', 'reupload_requested')),
  verification_notes TEXT,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Granular DPDP Act 2023 Consents (Section G)
CREATE TABLE IF NOT EXISTS public.admission_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.admission_applications(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN (
    'information_accuracy', 'academy_rules', 'privacy_policy',
    'terms_and_conditions', 'guardian_consent_minor', 'media_publication_optional',
    'digital_acknowledgement'
  )),
  is_granted BOOLEAN NOT NULL,
  policy_version TEXT NOT NULL DEFAULT 'v1.0',
  acknowledgement_name TEXT,
  ip_address INET,
  user_agent TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (application_id, consent_type)
);

-- ------------------------------------------------------------------------------
-- 3. Students Master Foundation (Module 07 — Unique BW-YYYY-XXXX ID)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  application_id UUID UNIQUE REFERENCES public.admission_applications(id) ON DELETE RESTRICT,
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  student_id_code TEXT NOT NULL UNIQUE, -- e.g. BW-2026-0001
  full_name TEXT NOT NULL,
  date_of_birth DATE,
  is_minor BOOLEAN NOT NULL DEFAULT false,
  mobile_number TEXT NOT NULL,
  email TEXT,
  guardian_name TEXT,
  guardian_mobile TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN (
    'active', 'inactive', 'on_hold', 'course_completed', 'dropout', 'transferred', 'archived'
  )),
  admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Link FK back from admission_applications
ALTER TABLE public.admission_applications
  ADD CONSTRAINT fk_admission_generated_student
  FOREIGN KEY (generated_student_id) REFERENCES public.students(id) ON DELETE SET NULL;

-- ------------------------------------------------------------------------------
-- Indexes (FKs, duplicate detection, workflow filters)
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_enquiries_pipeline ON public.enquiries(branch_id, pipeline_status, next_followup_at);
CREATE INDEX IF NOT EXISTS idx_enquiries_phone_norm ON public.enquiries(phone_normalized);
CREATE INDEX IF NOT EXISTS idx_enquiries_name_trgm ON public.enquiries USING gin (full_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_enquiry_followups_enq ON public.enquiry_followups(enquiry_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_status ON public.demo_bookings(status, preferred_date);

CREATE INDEX IF NOT EXISTS idx_admissions_status ON public.admission_applications(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admissions_phone_dob ON public.admission_applications(phone_normalized, date_of_birth);
CREATE INDEX IF NOT EXISTS idx_admissions_email ON public.admission_applications(lower(email)) WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_admission_history_app ON public.admission_status_history(application_id, changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_admission_docs_app ON public.admission_documents(application_id);
CREATE INDEX IF NOT EXISTS idx_students_org_status ON public.students(organization_id, status);
CREATE INDEX IF NOT EXISTS idx_students_code ON public.students(student_id_code);

-- Triggers
CREATE TRIGGER trg_enquiries_updated_at BEFORE UPDATE ON public.enquiries FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_demo_bookings_updated_at BEFORE UPDATE ON public.demo_bookings FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_admissions_updated_at BEFORE UPDATE ON public.admission_applications FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- Prevent tampering with admission_status_history
CREATE TRIGGER trg_admission_history_immutable
  BEFORE UPDATE OR DELETE ON public.admission_status_history
  FOR EACH ROW EXECUTE FUNCTION private.prevent_audit_mutation();

-- Prevent hard deletion of students (preserve financial/academic records!)
CREATE OR REPLACE FUNCTION private.prevent_student_delete()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'Students cannot be permanently deleted; set status to inactive or archived instead';
END;
$$;

CREATE TRIGGER trg_students_no_hard_delete
  BEFORE DELETE ON public.students
  FOR EACH ROW EXECUTE FUNCTION private.prevent_student_delete();

-- ------------------------------------------------------------------------------
-- RLS Enablement & Explicit Policies (Zero open leaks)
-- ------------------------------------------------------------------------------
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- CRM Enquiries
CREATE POLICY "enquiries_staff_select" ON public.enquiries
  FOR SELECT TO authenticated USING (private.has_permission('crm.view'));
CREATE POLICY "enquiries_staff_insert" ON public.enquiries
  FOR INSERT TO authenticated WITH CHECK (private.has_permission('crm.create'));
CREATE POLICY "enquiries_staff_update" ON public.enquiries
  FOR UPDATE TO authenticated
  USING (private.has_permission('crm.edit'))
  WITH CHECK (private.has_permission('crm.edit'));

CREATE POLICY "enquiry_followups_staff_all" ON public.enquiry_followups
  FOR ALL TO authenticated
  USING (private.has_permission('crm.view'))
  WITH CHECK (private.has_permission('crm.edit'));

-- Demo Bookings: public request insert allowed with consent; staff manage
CREATE POLICY "demo_bookings_public_insert" ON public.demo_bookings
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'requested' AND consent_given = true);
CREATE POLICY "demo_bookings_staff_select" ON public.demo_bookings
  FOR SELECT TO authenticated USING (private.has_permission('crm.view'));
CREATE POLICY "demo_bookings_staff_update" ON public.demo_bookings
  FOR UPDATE TO authenticated
  USING (private.has_permission('crm.edit'))
  WITH CHECK (private.has_permission('crm.edit'));

-- Admission Applications:
-- Public submissions run via server-only API routes (which enforce Zod, fee calculation,
-- resume-token hash checks, and duplicate detection). Direct client reads are strictly scoped.
CREATE POLICY "admissions_select_staff_or_own" ON public.admission_applications
  FOR SELECT TO authenticated
  USING (
    private.has_permission('admissions.view')
    OR applicant_user_id = (select auth.uid())
  );
CREATE POLICY "admissions_update_staff" ON public.admission_applications
  FOR UPDATE TO authenticated
  USING (private.has_permission('admissions.view'))
  WITH CHECK (private.has_permission('admissions.view'));

CREATE POLICY "admission_history_staff_read" ON public.admission_status_history
  FOR SELECT TO authenticated USING (private.has_permission('admissions.view'));
CREATE POLICY "admission_history_staff_insert" ON public.admission_status_history
  FOR INSERT TO authenticated
  WITH CHECK (private.has_permission('admissions.view') AND changed_by = (select auth.uid()));

CREATE POLICY "admission_docs_staff_all" ON public.admission_documents
  FOR ALL TO authenticated
  USING (private.has_permission('admissions.view'))
  WITH CHECK (private.has_permission('admissions.view'));

CREATE POLICY "admission_consents_staff_read" ON public.admission_consents
  FOR SELECT TO authenticated USING (private.has_permission('admissions.view'));

-- Students: staff view/edit OR own student profile
CREATE POLICY "students_select_staff_or_own" ON public.students
  FOR SELECT TO authenticated
  USING (
    private.has_permission('students.view')
    OR user_id = (select auth.uid())
  );
CREATE POLICY "students_insert_staff" ON public.students
  FOR INSERT TO authenticated WITH CHECK (private.has_permission('students.edit'));
CREATE POLICY "students_update_staff" ON public.students
  FOR UPDATE TO authenticated
  USING (private.has_permission('students.edit'))
  WITH CHECK (private.has_permission('students.edit'));
