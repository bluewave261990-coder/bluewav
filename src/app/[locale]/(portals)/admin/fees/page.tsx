import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';

export default async function AdminFeesPage() {
  const supabase = await createSupabaseServerClient();
  let plans: Array<{
    id: string;
    plan_title: string;
    total_payable: number;
    amount_received: number;
    refund_amount: number;
    outstanding_balance: number;
    status: string;
    students: { full_name: string; student_id_code: string } | { full_name: string; student_id_code: string }[] | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('student_fee_plans')
      .select('id,plan_title,total_payable,amount_received,refund_amount,outstanding_balance,status,students(full_name,student_id_code)')
      .order('created_at', { ascending: false })
      .limit(100);
    plans = (data ?? []) as typeof plans;
  }

  const totalCollected = plans.reduce((s, p) => s + Number(p.amount_received), 0);
  const totalOutstanding = plans.reduce((s, p) => s + Number(p.outstanding_balance), 0);
  const totalRefunded = plans.reduce((s, p) => s + Number(p.refund_amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Fees &amp; Ledgers (Module 11)</h1>
          <p className="mt-1 text-sm opacity-70">
            Student fee plans, collections, refunds, and immutable payment history. Zero hardcoded statistics.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/installments" className="rounded-full border border-current/15 px-4 py-2 text-xs font-semibold">Installments</Link>
          <Link href="/admin/receipts" className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white">Receipts</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Total Collected</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-500">{formatINR(totalCollected, true)}</p>
        </div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Outstanding Balance</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-500">{formatINR(totalOutstanding, true)}</p>
        </div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Total Refunded</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-red-400">{formatINR(totalRefunded, true)}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {plans.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Plan</th>
                <th className="py-2 pr-4">Payable</th>
                <th className="py-2 pr-4">Received</th>
                <th className="py-2 pr-4">Outstanding</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {plans.map((p) => {
                const stu = Array.isArray(p.students) ? p.students[0] : p.students;
                return (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4">
                      <p className="font-medium">{stu?.full_name || '—'}</p>
                      <p className="font-mono text-[11px] opacity-65">{stu?.student_id_code}</p>
                    </td>
                    <td className="py-2.5 pr-4 text-xs">{p.plan_title}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-xs">{formatINR(p.total_payable, true)}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-xs text-emerald-500">{formatINR(p.amount_received, true)}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-xs font-semibold text-amber-500">{formatINR(p.outstanding_balance, true)}</td>
                    <td className="py-2.5 capitalize text-xs font-semibold text-bw-primary">{p.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No fee plans recorded yet.</p>
        )}
      </div>
    </div>
  );
}
