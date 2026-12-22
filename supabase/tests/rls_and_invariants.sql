-- ==============================================================================
-- pgTAP Security & Invariant Verification Suite — Blue Waves Music Studio
-- Run after connecting a dedicated Supabase DB via: supabase test db
-- ==============================================================================

BEGIN;
SELECT plan(10);

-- 1. Every table in public schema MUST have Row Level Security enabled
SELECT is(
  (
    SELECT count(*)::int
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relrowsecurity = false
  ),
  0,
  'All public tables must have RLS enabled'
);

-- 2. Zero SECURITY DEFINER functions exposed in public schema
SELECT is(
  (
    SELECT count(*)::int
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prosecdef = true
  ),
  0,
  'No SECURITY DEFINER functions exposed in public schema'
);

-- 3. Exclusion constraints exist for scheduling conflict prevention
SELECT ok(
  EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_faculty_sessions'),
  'GiST exclusion constraint exists for faculty sessions'
);
SELECT ok(
  EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_classroom_sessions'),
  'GiST exclusion constraint exists for classroom sessions'
);
SELECT ok(
  EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_room_bookings'),
  'GiST exclusion constraint exists for studio room bookings'
);
SELECT ok(
  EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_engineer_bookings'),
  'GiST exclusion constraint exists for sound engineer bookings'
);

-- 4. Immutability & Financial Integrity Triggers exist
SELECT ok(
  EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_audit_logs_immutable'),
  'audit_logs is protected by append-only immutability trigger'
);
SELECT ok(
  EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_payments_immutable'),
  'finalized payments are protected against deletion and amount mutation'
);
SELECT ok(
  EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_receipts_immutable'),
  'receipts are protected by immutability trigger'
);
SELECT ok(
  EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_enforce_balanced_journal'),
  'double-entry balanced journal constraint trigger exists'
);

SELECT * FROM finish();
ROLLBACK;
