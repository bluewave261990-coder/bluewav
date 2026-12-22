-- ==============================================================================
-- Migration 0001: Core System, Multi-Branch, RBAC, Sequences & Audit Logs
-- Blue Waves Music Studio — Single Centralized PostgreSQL Database
-- ==============================================================================

-- Required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Non-exposed schema for privileged SECURITY DEFINER helper functions
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- ------------------------------------------------------------------------------
-- Utility: updated_at trigger
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- Core Organization, Business Divisions & Branches (Multi-branch ready)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  legal_name TEXT,
  tagline_primary TEXT NOT NULL DEFAULT 'Where Music Comes to Life.',
  tagline_secondary TEXT NOT NULL DEFAULT 'Create. Record. Learn. Inspire.',
  gstin TEXT,
  currency TEXT NOT NULL DEFAULT 'INR',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  date_format TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
  default_locale TEXT NOT NULL DEFAULT 'en' CHECK (default_locale IN ('en', 'hi')),
  logo_light_url TEXT,
  logo_dark_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#0066FF',
  secondary_color TEXT NOT NULL DEFAULT '#00D4FF',
  contact_email TEXT,
  contact_phone TEXT,
  whatsapp_number TEXT,
  website_url TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.business_divisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL CHECK (slug IN ('music-production', 'recording-studio', 'music-academy')),
  name_en TEXT NOT NULL,
  name_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  pin_code TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  phone TEXT,
  email TEXT,
  operating_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, code)
);

-- ------------------------------------------------------------------------------
-- User Profiles (1:1 with auth.users)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'hi')),
  preferred_theme TEXT NOT NULL DEFAULT 'dark' CHECK (preferred_theme IN ('light', 'dark')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  deactivated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- RBAC Tables (Granular role + permission + branch scoping)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT true,
  requires_mfa BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE, -- e.g. 'cms.publish', 'admissions.approve', 'fees.collect'
  module TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('view', 'create', 'edit', 'approve', 'archive', 'export', 'delete', 'publish')),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_branch_access (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  granted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  PRIMARY KEY (user_id, branch_id)
);

-- ------------------------------------------------------------------------------
-- System Settings & Atomic Document Sequences
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  setting_key TEXT NOT NULL,
  setting_value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN NOT NULL DEFAULT false,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, setting_key)
);

CREATE TABLE IF NOT EXISTS public.document_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL, -- 'student_id', 'application', 'receipt', 'invoice', 'certificate', 'project'
  period_key TEXT NOT NULL, -- e.g. '2026' or '2627' (Indian FY)
  prefix TEXT NOT NULL,
  last_number INT NOT NULL DEFAULT 0 CHECK (last_number >= 0),
  padding INT NOT NULL DEFAULT 4 CHECK (padding BETWEEN 3 AND 10),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, doc_type, period_key)
);

-- ------------------------------------------------------------------------------
-- Append-Only Audit Logs (Zero secrets / passwords logged)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  summary TEXT,
  changes_json JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes for FK & RLS performance
CREATE INDEX IF NOT EXISTS idx_business_divisions_org ON public.business_divisions(organization_id);
CREATE INDEX IF NOT EXISTS idx_branches_org ON public.branches(organization_id);
CREATE INDEX IF NOT EXISTS idx_profiles_org ON public.profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_perm ON public.role_permissions(permission_id);
CREATE INDEX IF NOT EXISTS idx_user_branch_access_branch ON public.user_branch_access(branch_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id, created_at DESC);

-- Triggers for updated_at
CREATE TRIGGER trg_organizations_updated_at BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_business_divisions_updated_at BEFORE UPDATE ON public.business_divisions FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_branches_updated_at BEFORE UPDATE ON public.branches FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- Prevent tampering with audit_logs
CREATE OR REPLACE FUNCTION private.prevent_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only; UPDATE and DELETE are prohibited';
END;
$$;

CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION private.prevent_audit_mutation();

-- ------------------------------------------------------------------------------
-- Private Authz Helper Functions (Safe SECURITY DEFINER in non-exposed schema)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION private.has_role(p_role_slug TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = true
      AND r.slug = p_role_slug
  );
$$;

CREATE OR REPLACE FUNCTION private.has_permission(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.profiles p ON p.id = ur.user_id
    LEFT JOIN public.role_permissions rp ON rp.role_id = r.id
    LEFT JOIN public.permissions perm ON perm.id = rp.permission_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = true
      AND (r.slug = 'super_admin' OR perm.code = p_code)
  );
$$;

CREATE OR REPLACE FUNCTION private.has_branch_access(p_branch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.has_role('super_admin') OR EXISTS (
    SELECT 1
    FROM public.user_branch_access uba
    JOIN public.profiles p ON p.id = uba.user_id
    WHERE uba.user_id = auth.uid()
      AND p.is_active = true
      AND uba.branch_id = p_branch_id
  );
$$;

-- Atomic gap-controlled ID generator (e.g., BW-2026-0001)
CREATE OR REPLACE FUNCTION private.generate_document_number(
  p_org_id UUID,
  p_doc_type TEXT,
  p_period_key TEXT,
  p_default_prefix TEXT,
  p_padding INT DEFAULT 4
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_next INT;
  v_prefix TEXT;
  v_pad INT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required to generate document numbers';
  END IF;

  INSERT INTO public.document_sequences (organization_id, doc_type, period_key, prefix, last_number, padding)
  VALUES (p_org_id, p_doc_type, p_period_key, p_default_prefix, 1, p_padding)
  ON CONFLICT (organization_id, doc_type, period_key)
  DO UPDATE SET
    last_number = public.document_sequences.last_number + 1,
    updated_at = timezone('utc', now())
  RETURNING last_number, prefix, padding INTO v_next, v_prefix, v_pad;

  RETURN v_prefix || '-' || p_period_key || '-' || lpad(v_next::TEXT, v_pad, '0');
END;
$$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_active_user() TO authenticated;
GRANT EXECUTE ON FUNCTION private.has_role(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION private.has_permission(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION private.has_branch_access(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION private.generate_document_number(UUID, TEXT, TEXT, TEXT, INT) TO authenticated;

-- Auto-create profile row on auth.users signup (never assigns privileged roles!)
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_org_id UUID;
BEGIN
  SELECT id INTO v_org_id FROM public.organizations ORDER BY created_at ASC LIMIT 1;

  INSERT INTO public.profiles (id, organization_id, full_name, email)
  VALUES (
    NEW.id,
    v_org_id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

-- ------------------------------------------------------------------------------
-- Enable RLS on ALL Core Tables & Define Explicit Policies
-- ------------------------------------------------------------------------------
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_branch_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read of basic brand identity (non-sensitive)
CREATE POLICY "organizations_public_read" ON public.organizations
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "organizations_admin_update" ON public.organizations
  FOR UPDATE TO authenticated
  USING (private.has_permission('settings.edit'))
  WITH CHECK (private.has_permission('settings.edit'));

CREATE POLICY "divisions_public_read" ON public.business_divisions
  FOR SELECT TO anon, authenticated USING (is_active = true OR private.has_permission('cms.view'));
CREATE POLICY "divisions_admin_manage" ON public.business_divisions
  FOR ALL TO authenticated
  USING (private.has_permission('settings.edit'))
  WITH CHECK (private.has_permission('settings.edit'));

CREATE POLICY "branches_public_read" ON public.branches
  FOR SELECT TO anon, authenticated USING (is_active = true OR private.has_permission('settings.view'));
CREATE POLICY "branches_admin_manage" ON public.branches
  FOR ALL TO authenticated
  USING (private.has_permission('settings.edit'))
  WITH CHECK (private.has_permission('settings.edit'));

-- Profiles: own read/update OR admin view/manage
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = id OR private.has_permission('users.view'));
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (private.has_permission('users.edit'))
  WITH CHECK (private.has_permission('users.edit'));

-- Roles & Permissions
CREATE POLICY "roles_auth_read" ON public.roles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "permissions_admin_read" ON public.permissions
  FOR SELECT TO authenticated USING (private.has_permission('roles.view'));
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR private.has_permission('roles.view'));
CREATE POLICY "user_roles_super_admin_manage" ON public.user_roles
  FOR ALL TO authenticated
  USING (private.has_role('super_admin'))
  WITH CHECK (private.has_role('super_admin'));
CREATE POLICY "role_permissions_admin_read" ON public.role_permissions
  FOR SELECT TO authenticated USING (private.has_permission('roles.view'));
CREATE POLICY "role_permissions_super_admin_manage" ON public.role_permissions
  FOR ALL TO authenticated
  USING (private.has_role('super_admin'))
  WITH CHECK (private.has_role('super_admin'));

CREATE POLICY "user_branch_select_own_or_admin" ON public.user_branch_access
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR private.has_permission('users.view'));
CREATE POLICY "user_branch_super_admin_manage" ON public.user_branch_access
  FOR ALL TO authenticated
  USING (private.has_role('super_admin'))
  WITH CHECK (private.has_role('super_admin'));

-- System settings: public flags only to anon; full access to settings admins
CREATE POLICY "settings_public_read" ON public.system_settings
  FOR SELECT TO anon, authenticated
  USING (is_public = true OR private.has_permission('settings.view'));
CREATE POLICY "settings_admin_manage" ON public.system_settings
  FOR ALL TO authenticated
  USING (private.has_permission('settings.edit'))
  WITH CHECK (private.has_permission('settings.edit'));

-- Document sequences: strictly internal admins
CREATE POLICY "doc_seq_admin_only" ON public.document_sequences
  FOR SELECT TO authenticated USING (private.has_permission('settings.view'));

-- Audit logs: append-only (view only to authorized roles; inserts via server/triggers)
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs
  FOR SELECT TO authenticated USING (private.has_permission('audit_logs.view'));
CREATE POLICY "audit_logs_auth_insert" ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL AND actor_id = (select auth.uid()));
