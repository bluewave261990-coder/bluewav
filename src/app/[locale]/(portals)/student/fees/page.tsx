import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatINR } from '@/lib/format';

export const metadata = {
  title: 'My Fees & Receipts',
  robots: { index: false, follow: false },
};

export default async function StudentFeesPage() {
  const supabase = await createSupabaseServerClient();
  let plans: Array<{
    id: string;
    plan_title: string;
    total_payable: number;
    amount_received: number;
    outstanding_balance: number;
    status: string;
  }> = [];
  let installments: Array<{
    id: string;
    label: string;
    due_date: string;
    amount_due: number;
    amount_paid: number;
    status: string;
  }> = [];

  if (supabase) {
    const [p, i] = await Promise.all([
      supabase.from('student_fee_plans').select('id,plan_title,total_payable,amount_received,outstanding_balance,status'),
      supabase.from('fee_installments').select('id,label,due_date,amount_due,amount_paid,status').order('due_date', { ascending: true }),
    ]);
    plans = p.data ?? [];
    installments = i.data ?? [];
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <BlueWavesLogo compact />
        <Link href="/student" className="text-xs text-bw-cyan hover:underline">← Student Dashboard</Link>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">My Fees &amp; Receipts</h1>
      <p className="mt-2 text-sm text-bw-muted">
        Scoped strictly via RLS to your own account. Online Razorpay checkout activates once gateway keys are configured in <code className="font-mono text-xs">.env.local</code>.
      </p>

      <div className="mt-8 space-y-6">
        {plans.length > 0 ? (
          plans.map((p) => (
            <div key={p.id} className="bw-card rounded-2xl p-6 flex flex-wrap justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-white">{p.plan_title}</h2>
                <p className="text-xs text-bw-muted mt-1 capitalize">Status: {p.status}</p>
              </div>
              <div className="text-right text-xs tabular-nums">
                <p className="text-bw-muted">Total: {formatINR(p.total_payable, true)}</p>
                <p className="text-emerald-400">Paid: {formatINR(p.amount_received, true)}</p>
                <p className="text-amber-300 font-bold text-sm">Due: {formatINR(p.outstanding_balance, true)}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="bw-card rounded-2xl p-6 text-sm text-bw-muted">
            No active fee plans found for your account yet.
          </div>
        )}

        {installments.length > 0 && (
          <div className="bw-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-white mb-3">Installment Schedule</h2>
            <ul className="space-y-2 text-xs">
              {installments.map((inst) => (
                <li key={inst.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-white/10 p-3">
                  <span>{inst.label} · Due {formatDateIN(inst.due_date)}</span>
                  <span className="tabular-nums font-semibold text-bw-cyan">
                    {formatINR(inst.amount_due, true)} ({inst.status})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
