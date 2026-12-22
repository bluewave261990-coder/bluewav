-- ==============================================================================
-- Migration 0004: Phase 3 — Academy MIS
-- Modules 07 (Students/Guardians), 08 (Courses/Syllabus Versioning),
-- 09 (Batches/Timetable + GiST Conflict Prevention), 10 (Attendance + Audit),
-- 12 (Faculty Management & Scoped RLS)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Guardians, Multi-Child Links, Student Docs/Notes/History & Enrollments (M07)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.guardians (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  relationship TEXT,
  mobile_number TEXT NOT NULL,
  alternate_mobile TEXT,
  email TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.student_guardians (
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  guardian_id UUID NOT NULL REFERENCES public.guardians(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  can_view_portal BOOLEAN NOT NULL DEFAULT false,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  PRIMARY KEY (student_id, guardian_id)
);

CREATE TABLE IF NOT EXISTS public.student_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0),
  storage_key TEXT,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.student_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  reason TEXT,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.student_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 2. Course Versioning & Syllabus Structure (M08)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  version_number INT NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  syllabus_notes TEXT,
  admission_fee NUMERIC(12,2),
  monthly_fee NUMERIC(12,2),
  full_course_fee NUMERIC(12,2),
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (course_id, version_number)
);

CREATE TABLE IF NOT EXISTS public.course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_version_id UUID NOT NULL REFERENCES public.course_versions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.course_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  lesson_type TEXT NOT NULL DEFAULT 'theory' CHECK (lesson_type IN ('theory', 'practical', 'video', 'audio', 'pdf', 'assignment')),
  duration_minutes INT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Multiple enrollments per student with frozen fee & version snapshots!
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  course_version_id UUID REFERENCES public.course_versions(id) ON DELETE SET NULL,
  course_level TEXT NOT NULL DEFAULT 'beginner' CHECK (course_level IN ('beginner', 'intermediate', 'advanced')),
  learning_mode TEXT NOT NULL DEFAULT 'offline' CHECK (learning_mode IN ('offline', 'online', 'hybrid')),
  class_format TEXT NOT NULL DEFAULT 'group' CHECK (class_format IN ('group', 'personal')),
  agreed_admission_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  agreed_monthly_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  agreed_full_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  enrolled_at DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on_hold', 'dropped', 'transferred')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 3. Faculty Management (M12 — Private operational & pay record)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.faculty (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  faculty_code TEXT NOT NULL UNIQUE, -- e.g. FAC-001
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  qualification TEXT,
  specialization TEXT,
  experience_years NUMERIC(4,1),
  joining_date DATE,
  employment_type TEXT NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'visiting', 'freelance')),
  pay_model TEXT NOT NULL DEFAULT 'monthly' CHECK (pay_model IN ('monthly', 'per_class', 'per_hour', 'hybrid')),
  base_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
  per_class_rate NUMERIC(12,2) NOT NULL DEFAULT 0,
  per_hour_rate NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.faculty_courses (
  faculty_id UUID NOT NULL REFERENCES public.faculty(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  PRIMARY KEY (faculty_id, course_id)
);

-- ------------------------------------------------------------------------------
-- 4. Classrooms, Batches, Schedules, Sessions & Holidays (M09)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  capacity INT NOT NULL DEFAULT 10 CHECK (capacity > 0),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  batch_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  faculty_id UUID REFERENCES public.faculty(id) ON DELETE SET NULL,
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE SET NULL,
  start_date DATE,
  end_date DATE,
  class_days TEXT[] NOT NULL DEFAULT '{}', -- e.g. {'mon','wed','fri'}
  start_time TIME,
  end_time TIME,
  max_capacity INT NOT NULL DEFAULT 15 CHECK (max_capacity > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('upcoming', 'active', 'completed', 'merged', 'cancelled', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.faculty_batches (
  faculty_id UUID NOT NULL REFERENCES public.faculty(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  PRIMARY KEY (faculty_id, batch_id)
);

CREATE TABLE IF NOT EXISTS public.batch_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  enrollment_id UUID REFERENCES public.enrollments(id) ON DELETE SET NULL,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  left_at DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'transferred', 'completed', 'dropped')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (batch_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.batch_transfer_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  from_batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  to_batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  reason TEXT,
  transferred_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  transferred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  holiday_date DATE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.class_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  faculty_id UUID REFERENCES public.faculty(id) ON DELETE SET NULL,
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE SET NULL,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  session_type TEXT NOT NULL DEFAULT 'regular' CHECK (session_type IN ('regular', 'makeup', 'extra', 'exam')),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'rescheduled', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CHECK (end_at > start_at)
);

-- GiST Exclusion Constraints: PREVENT overlapping faculty or classroom sessions!
ALTER TABLE public.class_sessions
  ADD CONSTRAINT no_overlapping_faculty_sessions
  EXCLUDE USING gist (
    faculty_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (faculty_id IS NOT NULL AND status IN ('scheduled', 'rescheduled', 'completed'));

ALTER TABLE public.class_sessions
  ADD CONSTRAINT no_overlapping_classroom_sessions
  EXCLUDE USING gist (
    classroom_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (classroom_id IS NOT NULL AND status IN ('scheduled', 'rescheduled', 'completed'));

-- Atomic Batch Capacity Enforcement Trigger
CREATE OR REPLACE FUNCTION private.enforce_batch_capacity()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v_max INT;
  v_active INT;
BEGIN
  IF NEW.status <> 'active' THEN
    RETURN NEW;
  END IF;

  SELECT max_capacity INTO v_max FROM public.batches WHERE id = NEW.batch_id FOR UPDATE;
  SELECT COUNT(*) INTO v_active
    FROM public.batch_students
   WHERE batch_id = NEW.batch_id
     AND status = 'active'
     AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

  IF v_active >= v_max THEN
    RAISE EXCEPTION 'Batch capacity (%) reached; cannot enroll additional student', v_max
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_batch_capacity
  BEFORE INSERT OR UPDATE ON public.batch_students
  FOR EACH ROW EXECUTE FUNCTION private.enforce_batch_capacity();

-- ------------------------------------------------------------------------------
-- 5. Attendance & Immutable Correction Audit Trail (M10)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  session_id UUID NOT NULL REFERENCES public.class_sessions(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'leave', 'holiday', 'makeup_class', 'cancelled_class')),
  remarks TEXT,
  client_mutation_id UUID UNIQUE, -- Offline PWA idempotency guard
  marked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  marked_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (session_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.attendance_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_id UUID NOT NULL REFERENCES public.attendance(id) ON DELETE CASCADE,
  old_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  reason TEXT NOT NULL,
  corrected_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  corrected_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_attendance_corrections_immutable
  BEFORE UPDATE OR DELETE ON public.attendance_corrections
  FOR EACH ROW EXECUTE FUNCTION private.prevent_audit_mutation();

-- ------------------------------------------------------------------------------
-- Helper Authz Functions for Faculty, Student & Parent Isolation
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.is_assigned_faculty_for_batch(p_batch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.faculty f
    LEFT JOIN public.batches b ON b.faculty_id = f.id AND b.id = p_batch_id
    LEFT JOIN public.faculty_batches fb ON fb.faculty_id = f.id AND fb.batch_id = p_batch_id
    WHERE f.user_id = auth.uid()
      AND f.is_active = true
      AND (b.id IS NOT NULL OR fb.batch_id IS NOT NULL)
  );
$$;

CREATE OR REPLACE FUNCTION private.is_verified_guardian_of(p_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.student_guardians sg
    JOIN public.guardians g ON g.id = sg.guardian_id
    WHERE g.user_id = auth.uid()
      AND sg.student_id = p_student_id
      AND sg.is_verified = true
      AND sg.can_view_portal = true
  );
$$;

REVOKE ALL ON FUNCTION private.is_assigned_faculty_for_batch(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_verified_guardian_of(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_assigned_faculty_for_batch(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_verified_guardian_of(UUID) TO authenticated;

-- ------------------------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_student_guardians_guardian ON public.student_guardians(guardian_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON public.enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON public.enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_course_versions_course ON public.course_versions(course_id);
CREATE INDEX IF NOT EXISTS idx_course_modules_ver ON public.course_modules(course_version_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_batches_course ON public.batches(course_id);
CREATE INDEX IF NOT EXISTS idx_batches_faculty ON public.batches(faculty_id);
CREATE INDEX IF NOT EXISTS idx_batch_students_student ON public.batch_students(student_id);
CREATE INDEX IF NOT EXISTS idx_batch_students_batch_active ON public.batch_students(batch_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_class_sessions_batch_time ON public.class_sessions(batch_id, start_at);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance(student_id, marked_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_batch ON public.attendance(batch_id, session_id);

-- Triggers
CREATE TRIGGER trg_guardians_updated_at BEFORE UPDATE ON public.guardians FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_enrollments_updated_at BEFORE UPDATE ON public.enrollments FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_faculty_updated_at BEFORE UPDATE ON public.faculty FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_batches_updated_at BEFORE UPDATE ON public.batches FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- ------------------------------------------------------------------------------
-- Enable RLS & Strict Isolation Policies (Zero Leaks!)
-- ------------------------------------------------------------------------------
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_transfer_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_corrections ENABLE ROW LEVEL SECURITY;

-- Guardians & Links
CREATE POLICY "guardians_staff_or_own" ON public.guardians FOR SELECT TO authenticated USING (private.has_permission('students.view') OR user_id = (select auth.uid()));
CREATE POLICY "guardians_admin_write" ON public.guardians FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));
CREATE POLICY "student_guardians_read" ON public.student_guardians FOR SELECT TO authenticated USING (private.has_permission('students.view') OR private.is_verified_guardian_of(student_id));
CREATE POLICY "student_guardians_admin_write" ON public.student_guardians FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));

-- Student docs/history/notes (strictly admin or own/guardian where safe)
CREATE POLICY "student_docs_staff_or_own" ON public.student_documents FOR SELECT TO authenticated USING (private.has_permission('students.view') OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid())));
CREATE POLICY "student_docs_admin_write" ON public.student_documents FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));
CREATE POLICY "student_history_staff" ON public.student_status_history FOR SELECT TO authenticated USING (private.has_permission('students.view'));
CREATE POLICY "student_notes_staff" ON public.student_notes FOR ALL TO authenticated USING (private.has_permission('students.view')) WITH CHECK (private.has_permission('students.edit'));

-- Course Versions / Modules / Lessons
CREATE POLICY "course_versions_auth_read" ON public.course_versions FOR SELECT TO authenticated USING (is_active = true OR private.has_permission('courses.view'));
CREATE POLICY "course_versions_admin_write" ON public.course_versions FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));
CREATE POLICY "course_modules_auth_read" ON public.course_modules FOR SELECT TO authenticated USING (true);
CREATE POLICY "course_modules_admin_write" ON public.course_modules FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));
CREATE POLICY "course_lessons_auth_read" ON public.course_lessons FOR SELECT TO authenticated USING (true);
CREATE POLICY "course_lessons_admin_write" ON public.course_lessons FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

-- Enrollments
CREATE POLICY "enrollments_read_scoped" ON public.enrollments FOR SELECT TO authenticated USING (
  private.has_permission('students.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "enrollments_admin_write" ON public.enrollments FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));

-- Faculty (private salary hidden from other faculty/students!)
CREATE POLICY "faculty_read_admin_or_own" ON public.faculty FOR SELECT TO authenticated USING (private.has_permission('students.view') OR private.has_permission('payroll.view') OR user_id = (select auth.uid()));
CREATE POLICY "faculty_admin_write" ON public.faculty FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));
CREATE POLICY "faculty_courses_admin" ON public.faculty_courses FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));
CREATE POLICY "faculty_batches_read" ON public.faculty_batches FOR SELECT TO authenticated USING (private.has_permission('courses.view') OR EXISTS (SELECT 1 FROM public.faculty f WHERE f.id = faculty_id AND f.user_id = (select auth.uid())));

-- Classrooms, Batches, Holidays, Sessions
CREATE POLICY "classrooms_auth_read" ON public.classrooms FOR SELECT TO authenticated USING (is_active = true OR private.has_permission('courses.view'));
CREATE POLICY "classrooms_admin_write" ON public.classrooms FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));
CREATE POLICY "batches_scoped_read" ON public.batches FOR SELECT TO authenticated USING (
  private.has_permission('courses.view')
  OR private.is_assigned_faculty_for_batch(id)
  OR EXISTS (SELECT 1 FROM public.batch_students bs JOIN public.students s ON s.id = bs.student_id WHERE bs.batch_id = batches.id AND s.user_id = (select auth.uid()))
);
CREATE POLICY "batches_admin_write" ON public.batches FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));
CREATE POLICY "batch_students_scoped_read" ON public.batch_students FOR SELECT TO authenticated USING (
  private.has_permission('students.view')
  OR private.is_assigned_faculty_for_batch(batch_id)
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "batch_students_admin_write" ON public.batch_students FOR ALL TO authenticated USING (private.has_permission('students.edit')) WITH CHECK (private.has_permission('students.edit'));
CREATE POLICY "batch_transfer_staff" ON public.batch_transfer_history FOR SELECT TO authenticated USING (private.has_permission('students.view'));
CREATE POLICY "holidays_auth_read" ON public.holidays FOR SELECT TO authenticated USING (true);
CREATE POLICY "holidays_admin_write" ON public.holidays FOR ALL TO authenticated USING (private.has_permission('settings.edit')) WITH CHECK (private.has_permission('settings.edit'));
CREATE POLICY "class_sessions_scoped_read" ON public.class_sessions FOR SELECT TO authenticated USING (
  private.has_permission('courses.view')
  OR private.is_assigned_faculty_for_batch(batch_id)
  OR EXISTS (SELECT 1 FROM public.batch_students bs JOIN public.students s ON s.id = bs.student_id WHERE bs.batch_id = class_sessions.batch_id AND s.user_id = (select auth.uid()))
);
CREATE POLICY "class_sessions_admin_write" ON public.class_sessions FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

-- Attendance (STRICT isolation: faculty assigned batch only; students own; guardians verified child)
CREATE POLICY "attendance_scoped_select" ON public.attendance FOR SELECT TO authenticated USING (
  private.has_permission('attendance.view')
  OR private.is_assigned_faculty_for_batch(batch_id)
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "attendance_staff_or_faculty_insert" ON public.attendance FOR INSERT TO authenticated WITH CHECK (
  private.has_permission('attendance.edit')
  OR private.is_assigned_faculty_for_batch(batch_id)
);
CREATE POLICY "attendance_staff_or_faculty_update" ON public.attendance FOR UPDATE TO authenticated
  USING (private.has_permission('attendance.edit') OR private.is_assigned_faculty_for_batch(batch_id))
  WITH CHECK (private.has_permission('attendance.edit') OR private.is_assigned_faculty_for_batch(batch_id));
CREATE POLICY "attendance_corrections_read" ON public.attendance_corrections FOR SELECT TO authenticated USING (private.has_permission('attendance.view'));
CREATE POLICY "attendance_corrections_insert" ON public.attendance_corrections FOR INSERT TO authenticated WITH CHECK (private.has_permission('attendance.edit') AND corrected_by = (select auth.uid()));
