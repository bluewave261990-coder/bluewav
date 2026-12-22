import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';

export default async function AdminAccountingPage() {
  const supabase = await createSupabaseServerClient();
  let incomeTotal = 0;
  let expenseTotal = 0;
  let journalCount = 0;

  if (supabase) {
    const [payRes, expRes, jeRes] = await Promise.all([
      supabase.from('payments').select('amount').eq('status', 'finalized'),
      supabase.from('expenses').select('amount'),
      supabase.from('journal_entries').select('id', { count: 'exact', head: true }),
    ]);
    incomeTotal = (payRes.data ?? []).reduce((s, r) => s + Number(r.amount), 0);
    expenseTotal = (expRes.data ?? []).reduce((s, r) => s + Number(r.amount), 0);
    journalCount = jeRes.count ?? 0;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Double-Entry Accounting (Module 21)</h1>
        <p className="mt-1 text-sm opacity-70">Enforced balanced journals across Music Academy, Recording Studio &amp; Music Production (India FY April–March).</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5"><p className="text-xs opacity-65">Finalized Income</p><p className="mt-1 text-2xl font-extrabold text-emerald-500 tabular-nums">{formatINR(incomeTotal)}</p></div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5"><p className="text-xs opacity-65">Total Expenses</p><p className="mt-1 text-2xl font-extrabold text-red-400 tabular-nums">{formatINR(expenseTotal)}</p></div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5"><p className="text-xs opacity-65">Net Surplus / Profit</p><p className="mt-1 text-2xl font-extrabold text-bw-primary tabular-nums">{formatINR(incomeTotal - expenseTotal)}</p></div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5"><p className="text-xs opacity-65">Journal Entries</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{journalCount}</p></div>
      </div>
    </div>
  );
}
