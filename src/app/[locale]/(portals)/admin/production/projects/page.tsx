import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';
import { calculateProjectProfitability } from '@/lib/studio/workflow';

export default async function AdminProductionProjectsPage() {
  const supabase = await createSupabaseServerClient();
  let projects: Array<{
    id: string;
    project_code: string;
    name: string;
    category: string;
    stage: string;
    quotation_amount: number;
    actual_expenses: number;
    revisions_used: number;
    max_revisions: number;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('production_projects')
      .select('id,project_code,name,category,stage,quotation_amount,actual_expenses,revisions_used,max_revisions')
      .order('created_at', { ascending: false })
      .limit(100);
    projects = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Music Production Projects (Module 17)</h1>
        <p className="mt-1 text-sm opacity-70">15-stage production pipeline with revision tracking, expense capture, payment-gated delivery, and live margin calculation.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {projects.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr><th className="py-2 pr-4">Code</th><th className="py-2 pr-4">Project</th><th className="py-2 pr-4">Stage</th><th className="py-2 pr-4">Revisions</th><th className="py-2 pr-4">Quote</th><th className="py-2 pr-4">Expenses</th><th className="py-2">Profit</th></tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {projects.map((p) => {
                const { profit, marginPercent } = calculateProjectProfitability({
                  revenue: Number(p.quotation_amount),
                  actualExpenses: Number(p.actual_expenses),
                });
                return (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">{p.project_code}</td>
                    <td className="py-2.5 pr-4 font-medium">{p.name}</td>
                    <td className="py-2.5 pr-4 capitalize text-xs text-bw-primary font-semibold">{p.stage.replace(/_/g, ' ')}</td>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{p.revisions_used} / {p.max_revisions}</td>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{formatINR(p.quotation_amount)}</td>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{formatINR(p.actual_expenses)}</td>
                    <td className="py-2.5 text-xs tabular-nums font-semibold text-emerald-500">{formatINR(profit)} ({marginPercent}%)</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No production projects active yet. Convert an approved quotation to spawn a project automatically.</p>
        )}
      </div>
    </div>
  );
}
