-- ==============================================================================
-- Migration 0005: Phase 4 — Fees, Installments, Receipts, Refunds & Razorpay
-- Modules 11 & 22 (NUMERIC(12,2), zero floats, immutable finalized records,
-- idempotent webhook deduplication)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Fee Structures, Discounts & Scholarships
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fee_structures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  fee_type TEXT NOT NULL DEFAULT 'course' CHECK (fee_type IN (
    'admission', 'registration', 'monthly', 'quarterly', 'annual',
    'course', 'personal_class', 'group_class', 'workshop',
    'examination', 'certificate', 'instrument_rental', 'other'
  )),
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (tax_percent BETWEEN 0 AND 28),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('fixed', 'percent')),
  value NUMERIC(12,2) NOT NULL CHECK (value >= 0),
  requires_approval BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS public.scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  reason TEXT,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 2. Student Fee Plans, Additional Charges & Installments
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_fee_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  enrollment_id UUID REFERENCES public.enrollments(id) ON DELETE SET NULL,
  plan_title TEXT NOT NULL,
  original_amount NUMERIC(12,2) NOT NULL CHECK (original_amount >= 0),
  additional_charges NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (additional_charges >= 0),
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  scholarship_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (scholarship_amount >= 0),
  tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (tax_percent BETWEEN 0 AND 28),
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total_payable NUMERIC(12,2) NOT NULL CHECK (total_payable >= 0),
  amount_received NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_received >= 0),
  advance_credit NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (advance_credit >= 0),
  refund_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (refund_amount >= 0),
  outstanding_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
  installment_plan_type TEXT NOT NULL DEFAULT 'monthly' CHECK (installment_plan_type IN ('full', 'quarterly', 'monthly', 'custom')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'settled', 'overdue', 'cancelled')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.fee_charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_plan_id UUID NOT NULL REFERENCES public.student_fee_plans(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  charge_type TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  due_date DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.fee_installments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_plan_id UUID NOT NULL REFERENCES public.student_fee_plans(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  installment_number INT NOT NULL CHECK (installment_number > 0),
  label TEXT NOT NULL,
  due_date DATE NOT NULL,
  amount_due NUMERIC(12,2) NOT NULL CHECK (amount_due > 0),
  amount_paid NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'overdue', 'waived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (fee_plan_id, installment_number)
);

-- ------------------------------------------------------------------------------
-- 3. Payment Gateway Orders & Idempotent Webhook Events (M22)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_gateway_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL DEFAULT 'razorpay',
  provider_order_id TEXT UNIQUE, -- e.g. order_xxx
  idempotency_key TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('student_fee', 'admission_fee', 'studio_booking', 'production_project', 'workshop')),
  reference_id UUID NOT NULL, -- fee_plan_id / installment_id / booking_id / etc.
  student_id UUID REFERENCES public.students(id) ON DELETE RESTRICT,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'attempted', 'captured', 'failed', 'refunded')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  signature_verified BOOLEAN NOT NULL DEFAULT false,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider, event_id)
);

-- ------------------------------------------------------------------------------
-- 4. Immutable Finalized Payments, Allocations, Receipts & Refunds (M11)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE RESTRICT,
  fee_plan_id UUID REFERENCES public.student_fee_plans(id) ON DELETE RESTRICT,
  gateway_order_id UUID REFERENCES public.payment_gateway_orders(id) ON DELETE RESTRICT,
  provider_payment_id TEXT UNIQUE, -- Razorpay pay_xxx (prevents duplicate captures!)
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_mode TEXT NOT NULL CHECK (payment_mode IN ('cash', 'upi', 'card', 'bank_transfer', 'online_gateway', 'cheque')),
  reference_number TEXT,
  payment_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  status TEXT NOT NULL DEFAULT 'finalized' CHECK (status IN ('finalized', 'reversed', 'partially_refunded', 'refunded')),
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.payment_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  installment_id UUID REFERENCES public.fee_installments(id) ON DELETE RESTRICT,
  charge_id UUID REFERENCES public.fee_charges(id) ON DELETE RESTRICT,
  allocated_amount NUMERIC(12,2) NOT NULL CHECK (allocated_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL UNIQUE REFERENCES public.payments(id) ON DELETE RESTRICT,
  receipt_number TEXT NOT NULL UNIQUE, -- e.g. BW-REC-2627-0001
  issued_to_name TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_mode TEXT NOT NULL,
  pdf_storage_key TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  issued_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  fee_plan_id UUID REFERENCES public.student_fee_plans(id) ON DELETE RESTRICT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  reason TEXT NOT NULL,
  refund_mode TEXT NOT NULL CHECK (refund_mode IN ('cash', 'upi', 'bank_transfer', 'online_gateway', 'credit_note')),
  provider_refund_id TEXT,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'processed', 'rejected')),
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Financial Immutability Triggers (NO deletion or amount alteration of finalized payments/receipts!)
CREATE OR REPLACE FUNCTION private.prevent_finalized_payment_tampering()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Finalized payments cannot be deleted; record a refund or reversal instead';
  END IF;
  IF NEW.amount <> OLD.amount OR NEW.payment_mode <> OLD.payment_mode OR NEW.student_id IS DISTINCT FROM OLD.student_id THEN
    RAISE EXCEPTION 'Finalized payment amounts/modes are immutable; use refunds or adjustment entries';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_payments_immutable
  BEFORE UPDATE OR DELETE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION private.prevent_finalized_payment_tampering();

CREATE TRIGGER trg_receipts_immutable
  BEFORE UPDATE OR DELETE ON public.receipts
  FOR EACH ROW EXECUTE FUNCTION private.prevent_audit_mutation();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_fee_plans_student ON public.student_fee_plans(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_installments_due ON public.fee_installments(student_id, due_date) WHERE status IN ('pending', 'partial', 'overdue');
CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(payment_date DESC, student_id);
CREATE INDEX IF NOT EXISTS idx_payments_fee_plan ON public.payments(fee_plan_id);
CREATE INDEX IF NOT EXISTS idx_payment_alloc_payment ON public.payment_allocations(payment_id);
CREATE INDEX IF NOT EXISTS idx_gateway_orders_ref ON public.payment_gateway_orders(reference_id);
CREATE INDEX IF NOT EXISTS idx_refunds_payment ON public.refunds(payment_id);

-- Updated-at triggers
CREATE TRIGGER trg_fee_plans_updated_at BEFORE UPDATE ON public.student_fee_plans FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_fee_installments_updated_at BEFORE UPDATE ON public.fee_installments FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_gateway_orders_updated_at BEFORE UPDATE ON public.payment_gateway_orders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- ------------------------------------------------------------------------------
-- Enable RLS on ALL Phase 4 Tables
-- ------------------------------------------------------------------------------
ALTER TABLE public.fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_fee_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_charges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_gateway_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;

-- Fee Config
CREATE POLICY "fee_structures_read" ON public.fee_structures FOR SELECT TO authenticated USING (true);
CREATE POLICY "fee_structures_admin" ON public.fee_structures FOR ALL TO authenticated USING (private.has_permission('accounting.post')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "discounts_read" ON public.discounts FOR SELECT TO authenticated USING (private.has_permission('fees.view'));
CREATE POLICY "discounts_admin" ON public.discounts FOR ALL TO authenticated USING (private.has_permission('accounting.post')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "scholarships_staff" ON public.scholarships FOR ALL TO authenticated USING (private.has_permission('fees.view')) WITH CHECK (private.has_permission('accounting.post'));

-- Student Fee Plans & Installments (scoped strictly to finance staff, own student, verified guardian)
CREATE POLICY "fee_plans_read" ON public.student_fee_plans FOR SELECT TO authenticated USING (
  private.has_permission('fees.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "fee_plans_write" ON public.student_fee_plans FOR ALL TO authenticated USING (private.has_permission('fees.collect')) WITH CHECK (private.has_permission('fees.collect'));

CREATE POLICY "fee_charges_read" ON public.fee_charges FOR SELECT TO authenticated USING (
  private.has_permission('fees.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "fee_charges_write" ON public.fee_charges FOR ALL TO authenticated USING (private.has_permission('fees.collect')) WITH CHECK (private.has_permission('fees.collect'));

CREATE POLICY "fee_installments_read" ON public.fee_installments FOR SELECT TO authenticated USING (
  private.has_permission('fees.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "fee_installments_write" ON public.fee_installments FOR ALL TO authenticated USING (private.has_permission('fees.collect')) WITH CHECK (private.has_permission('fees.collect'));

-- Payments, Allocations, Receipts & Refunds
CREATE POLICY "payments_read" ON public.payments FOR SELECT TO authenticated USING (
  private.has_permission('fees.view')
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = (select auth.uid()))
  OR private.is_verified_guardian_of(student_id)
);
CREATE POLICY "payments_insert" ON public.payments FOR INSERT TO authenticated WITH CHECK (private.has_permission('fees.collect'));

CREATE POLICY "payment_alloc_read" ON public.payment_allocations FOR SELECT TO authenticated USING (private.has_permission('fees.view'));
CREATE POLICY "payment_alloc_insert" ON public.payment_allocations FOR INSERT TO authenticated WITH CHECK (private.has_permission('fees.collect'));

CREATE POLICY "receipts_read" ON public.receipts FOR SELECT TO authenticated USING (
  private.has_permission('fees.view')
  OR EXISTS (
    SELECT 1 FROM public.payments p
    JOIN public.students s ON s.id = p.student_id
    WHERE p.id = payment_id AND s.user_id = (select auth.uid())
  )
);
CREATE POLICY "receipts_insert" ON public.receipts FOR INSERT TO authenticated WITH CHECK (private.has_permission('fees.collect'));

CREATE POLICY "refunds_staff" ON public.refunds FOR SELECT TO authenticated USING (private.has_permission('fees.view'));
CREATE POLICY "refunds_insert" ON public.refunds FOR INSERT TO authenticated WITH CHECK (private.has_permission('accounting.post'));

-- Gateway Orders: own or staff read; webhooks strictly server-only (no public policies!)
CREATE POLICY "gateway_orders_read" ON public.payment_gateway_orders FOR SELECT TO authenticated USING (
  private.has_permission('fees.view') OR created_by = (select auth.uid())
);
