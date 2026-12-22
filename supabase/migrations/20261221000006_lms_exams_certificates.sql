-- ==============================================================================
-- Migration 0006: Phase 5 — LMS, Examinations, Progress Reports,
-- Digital Student ID Cards & QR-Verified Certificates (Modules 13, 14 & 15)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Learning Management System (M13 — Private gated media only!)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  course_lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  material_type TEXT NOT NULL CHECK (material_type IN (
    'video_lesson', 'audio_lesson', 'music_notes', 'pdf_material',
    'practice_track', 'instrument_tutorial', 'recorded_class', 'live_link'
  )),
  -- Private R2 storage key (short-TTL signed URLs only; NEVER raw public URLs)
  storage_key TEXT,
  live_meeting_url TEXT,
  duration_seconds INT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES public.learning_materials(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (student_id, material_id)
);

CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  instructions TEXT,
  submission_type TEXT NOT NULL DEFAULT 'audio' CHECK (submission_type IN ('audio', 'video', 'written', 'practice_report', 'any')),
  due_date DATE,
  max_marks NUMERIC(6,2) NOT NULL DEFAULT 100,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  submission_type TEXT NOT NULL CHECK (submission_type IN ('audio', 'video', 'written', 'practice_report')),
  text_content TEXT,
  storage_key TEXT, -- Private R2 bucket: student-submissions
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  marks_awarded NUMERIC(6,2),
  faculty_feedback TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed', 'resubmit_requested')),
  UNIQUE (assignment_id, student_id)
);

-- ------------------------------------------------------------------------------
-- 2. Examinations, Results & Progress Reports (M14)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('vocal', 'instrument', 'rhythm', 'theory', 'monthly_review')),
  score NUMERIC(6,2),
  max_score NUMERIC(6,2) NOT NULL DEFAULT 100,
  comments TEXT,
  improvement_suggestions TEXT,
  assessed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assessed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.examinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN (
    'practical', 'theory', 'vocal', 'instrument', 'rhythm', 'assignment_eval', 'monthly_review', 'final'
  )),
  exam_date DATE NOT NULL,
  max_marks NUMERIC(6,2) NOT NULL CHECK (max_marks > 0),
  passing_marks NUMERIC(6,2) NOT NULL CHECK (passing_marks >= 0),
  assessment_criteria TEXT,
  examiner_id UUID REFERENCES public.faculty(id) ON DELETE SET NULL,
  results_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.examination_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  examination_id UUID NOT NULL REFERENCES public.examinations(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  marks_obtained NUMERIC(6,2) NOT NULL CHECK (marks_obtained >= 0),
  percentage NUMERIC(5,2) NOT NULL,
  grade TEXT NOT NULL,
  passed BOOLEAN NOT NULL,
  is_retest BOOLEAN NOT NULL DEFAULT false,
  faculty_comments TEXT,
  improvement_suggestions TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (examination_id, student_id, is_retest)
);

CREATE TABLE IF NOT EXISTS public.student_progress_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  period_label TEXT NOT NULL, -- e.g. 'Q3 2026'
  attendance_percentage NUMERIC(5,2),
  average_score NUMERIC(5,2),
  summary TEXT,
  recommendations TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  generated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 3. Student ID Cards & QR-Verified Certificates (M15)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificate_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  certificate_type TEXT NOT NULL CHECK (certificate_type IN (
    'admission_confirmation', 'bonafide', 'course_completion', 'workshop_participation', 'achievement'
  )),
  title_text TEXT NOT NULL,
  body_template TEXT NOT NULL,
  signature_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  student_id UUID REFERENCES public.students(id) ON DELETE RESTRICT,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  template_id UUID REFERENCES public.certificate_templates(id) ON DELETE SET NULL,
  certificate_number TEXT NOT NULL UNIQUE, -- e.g. BW-CERT-2026-0001
  verification_code TEXT NOT NULL UNIQUE,  -- short unguessable QR code
  certificate_type TEXT NOT NULL CHECK (certificate_type IN (
    'admission_confirmation', 'bonafide', 'course_completion', 'workshop_participation', 'achievement'
  )),
  holder_name TEXT NOT NULL,
  title TEXT NOT NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked', 'reissued')),
  revocation_reason TEXT,
  reissued_from_id UUID REFERENCES public.certificates(id) ON DELETE SET NULL,
  pdf_storage_key TEXT,
  issued_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.student_id_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  card_number TEXT NOT NULL UNIQUE,
  verification_code TEXT NOT NULL UNIQUE,
  holder_name TEXT NOT NULL,
  student_id_code TEXT NOT NULL,
  course_label TEXT,
  batch_label TEXT,
  admission_date DATE,
  valid_until DATE,
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked', 'expired')),
  issued_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_learning_materials_course ON public.learning_materials(course_id, is_published);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_student ON public.lesson_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_assignments_course ON public.assignments(course_id, batch_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_student ON public.examination_results(student_id);
CREATE INDEX IF NOT EXISTS idx_certificates_code ON public.certificates(verification_code);
CREATE INDEX IF NOT EXISTS idx_id_cards_code ON public.student_id_cards(verification_code);

-- Safe Public Verification Helper (returns MINIMAL non-sensitive fields only!)
CREATE OR REPLACE FUNCTION private.has_active_enrollment(p_course_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.enrollments e
    JOIN public.students s ON s.id = e.student_id
    WHERE s.user_id = auth.uid()
      AND e.course_id = p_course_id
      AND e.status = 'active'
  );
$$;

REVOKE ALL ON FUNCTION private.has_active_enrollment(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_active_enrollment(UUID) TO authenticated;

-- Triggers
CREATE TRIGGER trg_learning_materials_updated_at BEFORE UPDATE ON public.learning_materials FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_exam_results_updated_at BEFORE UPDATE ON public.examination_results FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- ------------------------------------------------------------------------------
-- Enable RLS & Strict Isolation Policies
-- ------------------------------------------------------------------------------
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.examinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.examination_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_id_cards ENABLE ROW LEVEL SECURITY;

-- LMS: Enrollment-gated!
CREATE POLICY "lms_materials_read" ON public.learning_materials FOR SELECT TO authenticated USING (
  private.has_permission('courses.view')
  OR (is_published = true AND private.has_active_enrollment(course_id))
);
CREATE POLICY "lms_materials_write" ON public.learning_materials FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "lesson_progress_own_or_staff" ON public.lesson_progress FOR ALL TO authenticated
  USING (private.has_permission('students.view') OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid())))
  WITH CHECK (private.has_permission('students.view') OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid())));

CREATE POLICY "assignments_read" ON public.assignments FOR SELECT TO authenticated USING (
  private.has_permission('courses.view')
  OR private.has_active_enrollment(course_id)
  OR (batch_id IS NOT NULL AND private.is_assigned_faculty_for_batch(batch_id))
);
CREATE POLICY "assignments_write" ON public.assignments FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "submissions_scoped" ON public.assignment_submissions FOR ALL TO authenticated
  USING (
    private.has_permission('courses.view')
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
    OR private.is_verified_guardian_of(student_id)
  )
  WITH CHECK (
    private.has_permission('courses.view')
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  );

-- Exams & Results (students/parents see PUBLISHED results only!)
CREATE POLICY "assessments_read" ON public.assessments FOR SELECT TO authenticated USING (
  private.has_permission('students.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "assessments_write" ON public.assessments FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "exams_read" ON public.examinations FOR SELECT TO authenticated USING (
  private.has_permission('courses.view') OR private.has_active_enrollment(course_id)
);
CREATE POLICY "exams_write" ON public.examinations FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "exam_results_read" ON public.examination_results FOR SELECT TO authenticated USING (
  private.has_permission('courses.view')
  OR (is_published = true AND EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid())))
  OR (is_published = true AND private.is_verified_guardian_of(student_id))
);
CREATE POLICY "exam_results_write" ON public.examination_results FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "progress_reports_read" ON public.student_progress_reports FOR SELECT TO authenticated USING (
  private.has_permission('students.view')
  OR (is_published = true AND EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid())))
  OR (is_published = true AND private.is_verified_guardian_of(student_id))
);
CREATE POLICY "progress_reports_write" ON public.student_progress_reports FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));

-- Certificates & ID Cards (QR verification hits server-only minimal projection!)
CREATE POLICY "cert_templates_admin" ON public.certificate_templates FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));
CREATE POLICY "certificates_scoped_read" ON public.certificates FOR SELECT TO authenticated USING (
  private.has_permission('students.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR (student_id IS NOT NULL AND private.is_verified_guardian_of(student_id))
);
CREATE POLICY "certificates_admin_write" ON public.certificates FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));

CREATE POLICY "id_cards_scoped_read" ON public.student_id_cards FOR SELECT TO authenticated USING (
  private.has_permission('students.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "id_cards_admin_write" ON public.student_id_cards FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));
