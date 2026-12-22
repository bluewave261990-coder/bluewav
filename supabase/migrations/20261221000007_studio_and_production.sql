-- ==============================================================================
-- Migration 0007: Phase 6 — Recording Studio Booking, Clients, Quotations &
-- 15-Stage Music Production Project Management (Modules 16, 17 & 18)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Clients & Contacts (M18)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_code TEXT NOT NULL UNIQUE, -- e.g. CL-2026-0001
  full_name TEXT NOT NULL,
  company_name TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  billing_address TEXT,
  gstin TEXT,
  feedback TEXT,
  internal_notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.client_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role_label TEXT,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 2. Recording Studio Pricing, Availability & Conflict-Checked Bookings (M16)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.studio_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.studio_rooms(id) ON DELETE CASCADE,
  label TEXT NOT NULL, -- e.g. 'Standard Hourly', 'Half-Day (4h)', 'Full-Day (8h)'
  duration_hours NUMERIC(5,2) NOT NULL CHECK (duration_hours > 0),
  rate NUMERIC(12,2) NOT NULL CHECK (rate >= 0),
  includes_engineer BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.studio_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.studio_rooms(id) ON DELETE CASCADE,
  block_type TEXT NOT NULL CHECK (block_type IN ('maintenance', 'holiday', 'private_hold')),
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CHECK (end_at > start_at)
);

CREATE TABLE IF NOT EXISTS public.studio_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  booking_code TEXT NOT NULL UNIQUE, -- e.g. BK-2026-0001
  room_id UUID NOT NULL REFERENCES public.studio_rooms(id) ON DELETE RESTRICT,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  sound_engineer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email TEXT,
  service_type TEXT NOT NULL,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  hold_expires_at TIMESTAMPTZ,
  artist_count INT NOT NULL DEFAULT 1 CHECK (artist_count > 0),
  project_description TEXT,
  equipment_requirements TEXT,
  engineer_required BOOLEAN NOT NULL DEFAULT true,
  special_instructions TEXT,
  estimated_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  advance_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN (
    'requested', 'pending_approval', 'payment_pending', 'confirmed',
    'in_progress', 'completed', 'cancelled', 'rescheduled', 'no_show'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CHECK (end_at > start_at)
);

-- GiST Exclusion Constraints: ZERO overlapping room or engineer bookings!
ALTER TABLE public.studio_bookings
  ADD CONSTRAINT no_overlapping_room_bookings
  EXCLUDE USING gist (
    room_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status IN ('confirmed', 'in_progress', 'payment_pending'));

ALTER TABLE public.studio_bookings
  ADD CONSTRAINT no_overlapping_engineer_bookings
  EXCLUDE USING gist (
    sound_engineer_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (sound_engineer_id IS NOT NULL AND status IN ('confirmed', 'in_progress'));

CREATE TABLE IF NOT EXISTS public.booking_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.studio_bookings(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  reason TEXT,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_booking_history_immutable
  BEFORE UPDATE OR DELETE ON public.booking_status_history
  FOR EACH ROW EXECUTE FUNCTION private.prevent_audit_mutation();

CREATE TABLE IF NOT EXISTS public.booking_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.studio_bookings(id) ON DELETE RESTRICT,
  payment_id UUID REFERENCES public.payments(id) ON DELETE RESTRICT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_type TEXT NOT NULL DEFAULT 'advance' CHECK (payment_type IN ('advance', 'balance', 'overtime', 'refund')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 3. Quotations & 15-Stage Music Production Projects (M17)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  quotation_number TEXT NOT NULL UNIQUE, -- e.g. BW-QT-2627-0001
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  project_title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'song', 'album', 'music_video', 'film_music', 'background_music',
    'commercial_jingle', 'podcast', 'voice_over', 'devotional_music'
  )),
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  max_revisions INT NOT NULL DEFAULT 3,
  terms TEXT,
  valid_until DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'approved', 'rejected', 'converted', 'expired')),
  converted_project_id UUID,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL,
  line_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.production_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  project_code TEXT NOT NULL UNIQUE, -- e.g. BW-PRJ-2026-0001
  quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'song', 'album', 'music_video', 'film_music', 'background_music',
    'commercial_jingle', 'podcast', 'voice_over', 'devotional_music'
  )),
  description TEXT,
  reference_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  producer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  composer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  sound_engineer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  start_date DATE,
  delivery_deadline DATE,
  quotation_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  advance_received NUMERIC(12,2) NOT NULL DEFAULT 0,
  remaining_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
  estimated_expenses NUMERIC(12,2) NOT NULL DEFAULT 0,
  actual_expenses NUMERIC(12,2) NOT NULL DEFAULT 0,
  max_revisions INT NOT NULL DEFAULT 3,
  revisions_used INT NOT NULL DEFAULT 0,
  -- Exact 15-stage workflow from Master Prompt §25
  stage TEXT NOT NULL DEFAULT 'enquiry' CHECK (stage IN (
    'enquiry', 'quotation', 'client_approval', 'advance_payment',
    'composition', 'arrangement', 'recording', 'editing',
    'mixing', 'mastering', 'client_review', 'revisions',
    'final_approval', 'delivery', 'project_closure'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.quotations
  ADD CONSTRAINT fk_quotation_converted_project
  FOREIGN KEY (converted_project_id) REFERENCES public.production_projects(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.project_members (
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_label TEXT NOT NULL,
  PRIMARY KEY (project_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.project_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_date DATE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.project_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.project_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.project_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  version_label TEXT NOT NULL,
  file_name TEXT NOT NULL,
  storage_key TEXT NOT NULL, -- Private R2 bucket: client-projects
  is_final_master BOOLEAN NOT NULL DEFAULT false,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.project_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  revision_number INT NOT NULL,
  requested_notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.project_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  feedback TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.project_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  file_id UUID REFERENCES public.project_files(id) ON DELETE SET NULL,
  delivered_at TIMESTAMPTZ,
  unlocked_by_payment BOOLEAN NOT NULL DEFAULT false,
  admin_override BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_studio_bookings_room_time ON public.studio_bookings(room_id, start_at);
CREATE INDEX IF NOT EXISTS idx_studio_bookings_client ON public.studio_bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_production_projects_client ON public.production_projects(client_id);
CREATE INDEX IF NOT EXISTS idx_production_projects_stage ON public.production_projects(stage);
CREATE INDEX IF NOT EXISTS idx_project_expenses_proj ON public.project_expenses(project_id);

-- Triggers
CREATE TRIGGER trg_clients_updated_at BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_studio_bookings_updated_at BEFORE UPDATE ON public.studio_bookings FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_quotations_updated_at BEFORE UPDATE ON public.quotations FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON public.production_projects FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- ------------------------------------------------------------------------------
-- Enable RLS & Strict Isolation
-- ------------------------------------------------------------------------------
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "clients_scoped" ON public.clients FOR SELECT TO authenticated USING (private.has_permission('studio.view') OR user_id = (select auth.uid()));
CREATE POLICY "clients_write" ON public.clients FOR ALL TO authenticated USING (private.has_permission('studio.edit')) WITH CHECK (private.has_permission('studio.edit'));
CREATE POLICY "client_contacts_staff" ON public.client_contacts FOR ALL TO authenticated USING (private.has_permission('studio.view')) WITH CHECK (private.has_permission('studio.edit'));

CREATE POLICY "studio_pricing_read" ON public.studio_pricing FOR SELECT TO anon, authenticated USING (is_active = true OR private.has_permission('studio.view'));
CREATE POLICY "studio_pricing_write" ON public.studio_pricing FOR ALL TO authenticated USING (private.has_permission('studio.edit')) WITH CHECK (private.has_permission('studio.edit'));
CREATE POLICY "studio_avail_read" ON public.studio_availability FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "studio_avail_write" ON public.studio_availability FOR ALL TO authenticated USING (private.has_permission('studio.edit')) WITH CHECK (private.has_permission('studio.edit'));

CREATE POLICY "bookings_public_insert" ON public.studio_bookings FOR INSERT TO anon, authenticated WITH CHECK (status = 'requested');
CREATE POLICY "bookings_scoped_read" ON public.studio_bookings FOR SELECT TO authenticated USING (
  private.has_permission('studio.view')
  OR sound_engineer_id = (select auth.uid())
  OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = (select auth.uid()))
);
CREATE POLICY "bookings_staff_update" ON public.studio_bookings FOR UPDATE TO authenticated USING (private.has_permission('studio.edit')) WITH CHECK (private.has_permission('studio.edit'));
CREATE POLICY "booking_history_read" ON public.booking_status_history FOR SELECT TO authenticated USING (private.has_permission('studio.view'));
CREATE POLICY "booking_history_insert" ON public.booking_status_history FOR INSERT TO authenticated WITH CHECK (private.has_permission('studio.edit') AND changed_by = (select auth.uid()));
CREATE POLICY "booking_payments_staff" ON public.booking_payments FOR ALL TO authenticated USING (private.has_permission('studio.view')) WITH CHECK (private.has_permission('fees.collect'));

CREATE POLICY "quotations_scoped_read" ON public.quotations FOR SELECT TO authenticated USING (
  private.has_permission('production.view')
  OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = (select auth.uid()))
);
CREATE POLICY "quotations_write" ON public.quotations FOR ALL TO authenticated USING (private.has_permission('production.edit')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "quotation_items_staff" ON public.quotation_items FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.edit'));

CREATE POLICY "projects_scoped_read" ON public.production_projects FOR SELECT TO authenticated USING (
  private.has_permission('production.view')
  OR producer_id = (select auth.uid())
  OR sound_engineer_id = (select auth.uid())
  OR EXISTS (SELECT 1 FROM public.project_members pm WHERE pm.project_id = production_projects.id AND pm.user_id = (select auth.uid()))
  OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = (select auth.uid()))
);
CREATE POLICY "projects_write" ON public.production_projects FOR ALL TO authenticated USING (private.has_permission('production.edit')) WITH CHECK (private.has_permission('production.edit'));

CREATE POLICY "project_members_staff" ON public.project_members FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "project_milestones_staff" ON public.project_milestones FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "project_tasks_staff" ON public.project_tasks FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "project_expenses_staff" ON public.project_expenses FOR ALL TO authenticated USING (private.has_permission('production.view') OR private.has_permission('accounting.view')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "project_files_staff" ON public.project_files FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "project_revisions_staff" ON public.project_revisions FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.edit'));
CREATE POLICY "project_feedback_staff" ON public.project_feedback FOR ALL TO authenticated USING (private.has_permission('production.view')) WITH CHECK (private.has_permission('production.view'));
CREATE POLICY "project_deliveries_scoped" ON public.project_deliveries FOR SELECT TO authenticated USING (
  private.has_permission('production.view')
  OR ((unlocked_by_payment = true OR admin_override = true) AND EXISTS (
    SELECT 1 FROM public.production_projects p JOIN public.clients c ON c.id = p.client_id
    WHERE p.id = project_id AND c.user_id = (select auth.uid())
  ))
);
