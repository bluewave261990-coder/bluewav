-- ==============================================================================
-- Migration 0008: Phase 7 — Equipment & Inventory (M19), Employees & Payroll (M20),
-- Complete Double-Entry Accounting (M21) — 3 Divisions + Consolidated
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Equipment & Inventory Management (M19)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.equipment_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.equipment_categories(id) ON DELETE SET NULL,
  asset_code TEXT NOT NULL UNIQUE, -- e.g. EQ-MIC-001
  name TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  serial_number TEXT,
  purchase_date DATE,
  purchase_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  supplier_name TEXT,
  warranty_until DATE,
  assigned_location TEXT,
  condition TEXT NOT NULL DEFAULT 'good' CHECK (condition IN ('new', 'good', 'fair', 'damaged', 'under_repair', 'retired')),
  availability_status TEXT NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'issued', 'in_studio', 'maintenance', 'retired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.equipment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id UUID NOT NULL REFERENCES public.equipment(id) ON DELETE RESTRICT,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('out', 'in', 'adjustment')),
  issued_to_name TEXT,
  issued_to_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  issued_to_student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  condition_note TEXT,
  expected_return_date DATE,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.equipment_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id UUID NOT NULL REFERENCES public.equipment(id) ON DELETE RESTRICT,
  assignee_type TEXT NOT NULL CHECK (assignee_type IN ('employee', 'student', 'room')),
  assignee_id UUID,
  assignee_label TEXT NOT NULL,
  issued_at DATE NOT NULL DEFAULT CURRENT_DATE,
  returned_at DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned', 'damaged'))
);

CREATE TABLE IF NOT EXISTS public.equipment_maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id UUID NOT NULL REFERENCES public.equipment(id) ON DELETE CASCADE,
  maintenance_type TEXT NOT NULL CHECK (maintenance_type IN ('preventive', 'repair', 'calibration')),
  description TEXT NOT NULL,
  vendor_name TEXT,
  cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  scheduled_date DATE,
  completed_date DATE,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.equipment_damage_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id UUID NOT NULL REFERENCES public.equipment(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'minor' CHECK (severity IN ('minor', 'moderate', 'critical')),
  estimated_repair_cost NUMERIC(12,2) DEFAULT 0,
  reported_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reported_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 2. Employees & Payroll Management (M20)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  employee_code TEXT NOT NULL UNIQUE, -- e.g. EMP-001
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  designation TEXT NOT NULL,
  department TEXT,
  joining_date DATE,
  employment_type TEXT NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'freelance')),
  monthly_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
  -- Bank details strictly restricted to Super Admin / Accountant RLS
  bank_account_masked TEXT,
  bank_ifsc TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.employee_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'leave', 'holiday')),
  overtime_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
  remarks TEXT,
  UNIQUE (employee_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS public.employee_leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  leave_type TEXT NOT NULL CHECK (leave_type IN ('casual', 'sick', 'earned', 'unpaid')),
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.salary_structures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  basic_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  hra NUMERIC(12,2) NOT NULL DEFAULT 0,
  allowances NUMERIC(12,2) NOT NULL DEFAULT 0,
  pf_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
  esi_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
  pt_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
  tds_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS public.salary_advances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE RESTRICT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  advance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reason TEXT,
  recovered BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.payroll (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  period_label TEXT NOT NULL, -- e.g. '2026-12'
  total_gross NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_deductions NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_net NUMERIC(14,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid')),
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, period_label)
);

CREATE TABLE IF NOT EXISTS public.payroll_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payroll_id UUID NOT NULL REFERENCES public.payroll(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES public.employees(id) ON DELETE RESTRICT,
  payee_name TEXT NOT NULL,
  base_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  class_or_session_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  overtime_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  incentives NUMERIC(12,2) NOT NULL DEFAULT 0,
  advance_recovery NUMERIC(12,2) NOT NULL DEFAULT 0,
  other_deductions NUMERIC(12,2) NOT NULL DEFAULT 0,
  net_payable NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid'))
);

-- ------------------------------------------------------------------------------
-- 3. Complete Double-Entry Accounting System (M21)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.financial_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  label TEXT NOT NULL, -- e.g. 'FY 2026-27'
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_locked BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (organization_id, label)
);

CREATE TABLE IF NOT EXISTS public.chart_of_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  account_code TEXT NOT NULL,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('asset', 'liability', 'equity', 'income', 'expense')),
  division_slug TEXT CHECK (division_slug IN ('music-academy', 'recording-studio', 'music-production')),
  is_system BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE (organization_id, account_code)
);

CREATE TABLE IF NOT EXISTS public.bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('cash', 'bank', 'gateway')),
  opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
  current_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  financial_year_id UUID REFERENCES public.financial_years(id) ON DELETE RESTRICT,
  division_slug TEXT CHECK (division_slug IN ('music-academy', 'recording-studio', 'music-production')),
  entry_number TEXT NOT NULL UNIQUE, -- e.g. BW-JV-2627-0001
  entry_date DATE NOT NULL,
  voucher_type TEXT NOT NULL DEFAULT 'journal' CHECK (voucher_type IN ('journal', 'receipt', 'payment', 'sales', 'purchase', 'credit_note', 'reversal')),
  description TEXT NOT NULL,
  source_entity_type TEXT,
  source_entity_id UUID,
  reverses_entry_id UUID REFERENCES public.journal_entries(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'reversed')),
  posted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  posted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.journal_entry_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id UUID NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.chart_of_accounts(id) ON DELETE RESTRICT,
  debit NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  narration TEXT,
  CHECK (NOT (debit > 0 AND credit > 0))
);

-- STRICT Double-Entry Balanced Journal Trigger (deferred to commit!)
CREATE OR REPLACE FUNCTION private.enforce_balanced_journal()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  v_entry_id UUID := COALESCE(NEW.journal_entry_id, OLD.journal_entry_id);
  v_status TEXT;
  v_debit NUMERIC(14,2);
  v_credit NUMERIC(14,2);
BEGIN
  SELECT status INTO v_status FROM public.journal_entries WHERE id = v_entry_id;
  IF v_status = 'posted' THEN
    SELECT COALESCE(SUM(debit), 0), COALESCE(SUM(credit), 0)
      INTO v_debit, v_credit
      FROM public.journal_entry_lines
     WHERE journal_entry_id = v_entry_id;

    IF v_debit <= 0 OR v_debit <> v_credit THEN
      RAISE EXCEPTION 'Unbalanced journal entry rejected (debit % != credit %)', v_debit, v_credit;
    END IF;
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_enforce_balanced_journal
  AFTER INSERT OR UPDATE OR DELETE ON public.journal_entry_lines
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION private.enforce_balanced_journal();

-- Suppliers, Purchases, Expenses, Invoices, Credit Notes, Bank Reconciliation
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  gstin TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  invoice_number TEXT,
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  division_slug TEXT CHECK (division_slug IN ('music-academy', 'recording-studio', 'music-production')),
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid')),
  journal_entry_id UUID REFERENCES public.journal_entries(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  division_slug TEXT CHECK (division_slug IN ('music-academy', 'recording-studio', 'music-production')),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_mode TEXT NOT NULL DEFAULT 'bank_transfer',
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  journal_entry_id UUID REFERENCES public.journal_entries(id) ON DELETE RESTRICT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  invoice_number TEXT NOT NULL UNIQUE, -- e.g. BW-INV-2627-0001
  division_slug TEXT CHECK (division_slug IN ('music-academy', 'recording-studio', 'music-production')),
  client_id UUID REFERENCES public.clients(id) ON DELETE RESTRICT,
  student_id UUID REFERENCES public.students(id) ON DELETE RESTRICT,
  billed_to_name TEXT NOT NULL,
  billed_to_gstin TEXT,
  invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  igst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('draft', 'issued', 'paid', 'partial', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  hsn_sac_code TEXT,
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL,
  line_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.credit_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  credit_note_number TEXT NOT NULL UNIQUE,
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  journal_entry_id UUID REFERENCES public.journal_entries(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.bank_reconciliation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_account_id UUID NOT NULL REFERENCES public.bank_accounts(id) ON DELETE RESTRICT,
  statement_date DATE NOT NULL,
  statement_balance NUMERIC(14,2) NOT NULL,
  book_balance NUMERIC(14,2) NOT NULL,
  difference NUMERIC(14,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'reconciled' CHECK (status IN ('pending', 'reconciled', 'discrepancy')),
  reconciled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_equipment_status ON public.equipment(availability_status, condition);
CREATE INDEX IF NOT EXISTS idx_equipment_tx_eq ON public.equipment_transactions(equipment_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON public.journal_entries(entry_date DESC, division_slug);
CREATE INDEX IF NOT EXISTS idx_journal_lines_entry ON public.journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_acct ON public.journal_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date_div ON public.expenses(expense_date DESC, division_slug);

-- Triggers
CREATE TRIGGER trg_equipment_updated_at BEFORE UPDATE ON public.equipment FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_employees_updated_at BEFORE UPDATE ON public.employees FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- Enable RLS on ALL Phase 7 Tables
ALTER TABLE public.equipment_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_damage_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entry_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_reconciliation ENABLE ROW LEVEL SECURITY;

-- Inventory policies
CREATE POLICY "eq_cat_read" ON public.equipment_categories FOR SELECT TO authenticated USING (private.has_permission('inventory.view'));
CREATE POLICY "eq_cat_write" ON public.equipment_categories FOR ALL TO authenticated USING (private.has_permission('inventory.edit')) WITH CHECK (private.has_permission('inventory.edit'));
CREATE POLICY "eq_read" ON public.equipment FOR SELECT TO authenticated USING (private.has_permission('inventory.view'));
CREATE POLICY "eq_write" ON public.equipment FOR ALL TO authenticated USING (private.has_permission('inventory.edit')) WITH CHECK (private.has_permission('inventory.edit'));
CREATE POLICY "eq_tx_all" ON public.equipment_transactions FOR ALL TO authenticated USING (private.has_permission('inventory.view')) WITH CHECK (private.has_permission('inventory.edit'));
CREATE POLICY "eq_assign_all" ON public.equipment_assignments FOR ALL TO authenticated USING (private.has_permission('inventory.view')) WITH CHECK (private.has_permission('inventory.edit'));
CREATE POLICY "eq_maint_all" ON public.equipment_maintenance FOR ALL TO authenticated USING (private.has_permission('inventory.view')) WITH CHECK (private.has_permission('inventory.edit'));
CREATE POLICY "eq_dmg_all" ON public.equipment_damage_reports FOR ALL TO authenticated USING (private.has_permission('inventory.view')) WITH CHECK (private.has_permission('inventory.edit'));

-- HR & Payroll policies (strictly restricted!)
CREATE POLICY "employees_scoped" ON public.employees FOR SELECT TO authenticated USING (private.has_permission('payroll.view') OR user_id = (select auth.uid()));
CREATE POLICY "employees_write" ON public.employees FOR ALL TO authenticated USING (private.has_permission('payroll.approve')) WITH CHECK (private.has_permission('payroll.approve'));
CREATE POLICY "emp_att_all" ON public.employee_attendance FOR ALL TO authenticated USING (private.has_permission('payroll.view')) WITH CHECK (private.has_permission('payroll.approve'));
CREATE POLICY "emp_leaves_all" ON public.employee_leaves FOR ALL TO authenticated USING (private.has_permission('payroll.view')) WITH CHECK (private.has_permission('payroll.view'));
CREATE POLICY "salary_struct_all" ON public.salary_structures FOR ALL TO authenticated USING (private.has_permission('payroll.view')) WITH CHECK (private.has_permission('payroll.approve'));
CREATE POLICY "salary_adv_all" ON public.salary_advances FOR ALL TO authenticated USING (private.has_permission('payroll.view')) WITH CHECK (private.has_permission('payroll.approve'));
CREATE POLICY "payroll_all" ON public.payroll FOR ALL TO authenticated USING (private.has_permission('payroll.view')) WITH CHECK (private.has_permission('payroll.approve'));
CREATE POLICY "payroll_items_all" ON public.payroll_items FOR ALL TO authenticated USING (private.has_permission('payroll.view')) WITH CHECK (private.has_permission('payroll.approve'));

-- Accounting policies (Accountant & Super Admin ONLY!)
CREATE POLICY "fy_all" ON public.financial_years FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "coa_all" ON public.chart_of_accounts FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "bank_acct_all" ON public.bank_accounts FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "je_all" ON public.journal_entries FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "jel_all" ON public.journal_entry_lines FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "suppliers_all" ON public.suppliers FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "purchases_all" ON public.purchases FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "expenses_all" ON public.expenses FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "invoices_all" ON public.invoices FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "invoice_items_all" ON public.invoice_items FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "credit_notes_all" ON public.credit_notes FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
CREATE POLICY "bank_recon_all" ON public.bank_reconciliation FOR ALL TO authenticated USING (private.has_permission('accounting.view')) WITH CHECK (private.has_permission('accounting.post'));
