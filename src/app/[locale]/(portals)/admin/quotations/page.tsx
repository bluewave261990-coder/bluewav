import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';

export default async function AdminQuotationsPage() {
  const supabase = await createSupabaseServerClient();
  let quotes: Array<{ id: string; quotation_number: string; project_title: string; total_amount: number; status: string }> = [];
  if (supabase) {
    const { data } = await supabase.from('quotations').select('id,quotation_number,project_title,total_amount,status').order('created_at', { ascending: false }).limit(100);
    quotes = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Quotations (Module 17)</h1>
        <p className="mt-1 text-sm opacity-70">Approved quotations convert atomically into 15-stage production projects preserving quoted terms and revision limits.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {quotes.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {quotes.map((q) => (
              <li key={q.id} className="flex justify-between rounded-xl border border-current/10 p-3">
                <span><strong className="font-mono text-xs">{q.quotation_number}</strong> · {q.project_title}</span>
                <span className="text-xs font-semibold text-bw-primary tabular-nums">{formatINR(q.total_amount)} ({q.status})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No quotations drafted yet.</p>
        )}
      </div>
    </div>
  );
}
