import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatINR } from '@/lib/format';

export default async function AdminPayrollPage() {
  const supabase = await createSupabaseServerClient();
  let runs: Array<{ id: string; period_label: string; total_gross: number; total_deductions: number; total_net: number; status: string }> = [];
  if (supabase) {
    const { data } = await supabase.from('payroll').select('id,period_label,total_gross,total_deductions,total_net,status').order('period_label', { ascending: false });
    runs = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Payroll Management (Module 20)</h1>
        <p className="mt-1 text-sm opacity-70">Supports monthly salaries, per-class faculty pay, per-session engineer pay, incentives, advances &amp; statutory deductions.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {runs.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {runs.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between rounded-xl border border-current/10 p-3">
                <span className="font-semibold">{r.period_label}</span>
                <span className="tabular-nums text-xs">Gross: {formatINR(r.total_gross)} · Ded: {formatINR(r.total_deductions)} · Net: <strong>{formatINR(r.total_net)}</strong> ({r.status})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No payroll runs processed yet. Checked as of {formatDateIN(new Date())}.</p>
        )}
      </div>
    </div>
  );
}
